import"./quick.js";
import{answer}from"./chunk-A3U2KBR5.js";import{GATE,patient,pause}from"./chunk-TZ6EWNKH.js";import*as THREE from"three";var BASE=`
uniform int forceMode;
const int W[16] = int[16](0,4,9,13,17,21,26,30,34,38,43,47,51,55,60,64);
const int U[8] = int[8](0,9,18,27,37,46,55,64);
const int V[4] = int[4](0,21,43,64);
vec4 samples[16];
float visibility[16];
float covered(float x) { return x*step(255.0*cut,x); }
// At the tip of a mip chain one wrong side of the cut can erase the whole leaf.
float crossing(float a,float b) {
  return cut>0.0 && (a<cut*255.0)!=(b<cut*255.0) ? (level>=3?1e7:4000.0) : 0.0;
}
#ifdef SMALL_NORMALS
// On the small leaf sheet, try giving either slope or transmission
// its own index. The fourth channel stores occlusion, never coverage.
uniform int rotations;
int rotation=0;
vec4 swapAxis(vec4 p,int r) {
  return r==1 ? p.agbr : r==2 ? p.rabg : r==3 ? p.rgab : p;
}
#endif
vec4 weights(int i) {
  vec4 w=vec4(vec3(visibility[i]),cut > 0.0 ? 2.0 : 1.4);
#ifdef SMALL_NORMALS
  if(rotations!=0) w=swapAxis(vec4(w.rgb,0.75),rotation);
#endif
  return w;
}
`,PACK=BASE+`
// A mode 6 endpoint has just one low bit in common. Keep alpha exact on silhouettes.
uvec4 snap(vec4 x) {
  x = clamp(x, 0.0, 255.0);
  vec4 a = min(floor(x * 0.5 + 0.5) * 2.0, 254.0), b = floor(x * 0.5) * 2.0 + 1.0;
  vec4 w = vec4(1.0,1.0,1.0,cut > 0.0 ? 4.0 : 1.0);
  return uvec4(dot((b-x)*w,b-x) < dot((a-x)*w,a-x) ? b : a);
}
void line(vec4 m, mat4 c, out vec4 a, out vec4 b) {
  vec4 v = c[0];
  if (dot(c[1],c[1]) > dot(v,v)) v = c[1];
  if (dot(c[2],c[2]) > dot(v,v)) v = c[2];
  if (dot(c[3],c[3]) > dot(v,v)) v = c[3];
  for (int j=0; j<4; j++) { v = c*v; v /= max(length(v),1e-8); }
  float low = 0.0, high = 0.0;
  for (int j=0; j<side; j++) {
    float f = dot(samples[j]-m,v);
    if (visibility[j] > 0.025 || v.a != 0.0) { low = min(low,f); high = max(high,f); }
  }
  a = m + low*v; b = m + high*v;
}
vec4 indexAt(int i, vec4 p, vec4 a, vec4 d, int mode) {
  vec4 w = weights(i)*d;
  if (mode==6) return vec4(float(W[int(clamp(round(15.0*dot(p-a,w)/max(dot(d,w),0.0001)),0.0,15.0))]) / 64.0);
  vec2 t = vec2(dot((p-a).rgb,d.rgb), (p.a-a.a)*d.a) / max(vec2(dot(d.rgb,d.rgb), d.a*d.a), vec2(0.0001));
  ivec2 k = ivec2(clamp(round(t*3.0),0.0,3.0));
  int m=int(clamp(round(t.x*7.0),0.0,7.0));
  return vec4(vec3(mode==4 ? U[m] : V[k.x]),V[k.y])/64.0;
}
void fit(inout vec4 a, inout vec4 b, int mode) {
  vec4 aa=vec4(0), ab=aa, bb=aa, pa=aa, pb=aa;
  for (int i=0; i<side; i++) {
    vec4 p=samples[i], t=indexAt(i,p,a,b-a,mode), u=1.0-t, w=weights(i);
    aa+=w*u*u; ab+=w*u*t; bb+=w*t*t; pa+=p*w*u; pb+=p*w*t;
  }
  vec4 det=aa*bb-ab*ab;
  a=mix(a,(pa*bb-pb*ab)/max(det,vec4(1e-6)),greaterThan(det,vec4(1e-5)));
  b=mix(b,(pb*aa-pa*ab)/max(det,vec4(1e-6)),greaterThan(det,vec4(1e-5)));
}
uvec4 mode6(uvec4 a,uvec4 b,uvec2 k) {
  if ((k.x&8u)!=0u) { uvec4 t=a; a=b; b=t; k=~k; }
  uint pa=a.x&1u, pb=b.x&1u;
  a>>=1; b>>=1;
  return uvec4(64u | a.r<<7 | b.r<<14 | a.g<<21 | b.g<<28,
    b.g>>4 | a.b<<3 | b.b<<10 | a.a<<17 | b.a<<24 | pa<<31,
    pb | (k.x&7u)<<1 | (k.x&0xfffffff0u), k.y);
}
uvec4 mode5(uvec4 a,uvec4 b,uint k,uint h) {
  if ((k&2u)!=0u) { uvec3 t=a.rgb; a.rgb=b.rgb; b.rgb=t; k=~k; }
  if ((h&2u)!=0u) { uint t=a.a; a.a=b.a; b.a=t; h=~h; }
  a.rgb>>=1; b.rgb>>=1;
  return uvec4(32u | a.r<<8 | b.r<<15 | a.g<<22 | b.g<<29,
    b.g>>3 | a.b<<4 | b.b<<11 | a.a<<18 | b.a<<26,
    b.a>>6 | (k&1u)<<2 | (k&0xfffffffcu)<<1, k>>31 | (h&1u)<<1 | (h&0xfffffffcu));
}
uvec4 quant5(vec4 x) {
  uvec4 q=uvec4(clamp(round(x*vec4(vec3(127.0/255.0),1)),vec4(0),vec4(127,127,127,255)));
  q.rgb=(q.rgb<<1)|(q.rgb>>6); return q;
}
// Mode 4. Alpha uses the first index set. The RGB line gets eight steps.
uvec4 mode4(uvec4 a,uvec4 b,uint h,uvec2 k) {
  if ((h&2u)!=0u) { uint t=a.a; a.a=b.a; b.a=t; h=~h; }
  if ((k.x&4u)!=0u) { uvec3 t=a.rgb; a.rgb=b.rgb; b.rgb=t; k=~k; }
  a.rgb>>=3; b.rgb>>=3; a.a>>=2; b.a>>=2;
  return uvec4(144u | a.r<<8 | b.r<<13 | a.g<<18 | b.g<<23 | a.b<<28,
    a.b>>4 | b.b<<1 | a.a<<6 | b.a<<12 | (h&1u)<<18 | (h&0xfffffffcu)<<17,
    h>>15 | (k.x&3u)<<17 | (k.x&0x00fffff8u)<<16,
    (k.x&0x00ffffffu)>>16 | k.y<<8);
}
uvec4 quant4(vec4 x) {
  uvec4 q=uvec4(clamp(round(x*vec4(vec3(31.0/255.0),63.0/255.0)),vec4(0),vec4(31,31,31,63)));
  q.rgb=(q.rgb<<3)|(q.rgb>>2); q.a=(q.a<<2)|(q.a>>4); return q;
}
void singleSubset(ivec2 origin,vec4 sum,vec4 mean,vec4 lo,vec4 hi,out float score) {
  mat4 c=mat4(0), s=mat4(0);
  for (int i=0;i<side;i++) {
    vec4 p=samples[i], d=p-sum;
    c+=outerProduct(d,d);
    d=vec4(p.rgb-mean.rgb,0); s+=visibility[i]*outerProduct(d,d);
  }
  vec4 a,b,x,y;
  line(sum,c,a,b); line(mean,s,x,y); x.a=lo.a; y.a=hi.a;
  vec4 l=x,top=y;
  for (int passNo=0;passNo<side/8;passNo++) {
    a=vec4(snap(a)); b=vec4(snap(b)); fit(a,b,6);
    x=vec4(quant5(x)); y=vec4(quant5(y)); fit(x,y,5);
    l=vec4(quant4(l)); top=vec4(quant4(top)); fit(l,top,4);
  }
  uvec4 L=quant4(l), H=quant4(top);
  vec4 base=vec4(L), span=vec4(H)-base;
  uvec2 steps=uvec2(0); uint mask=0u; float error4=0.0;

  uvec4 A=snap(a), B=snap(b), X=quant5(x), Y=quant5(y);
  a=vec4(A); b=vec4(B)-a; x=vec4(X); y=vec4(Y)-x;
  uvec2 indices=uvec2(0);
  uint rgb=0u, alpha=0u;
  vec2 err=vec2(0);
  vec4 areas=vec4(0);
  vec2 means=vec2(0), num=vec2(0);
  uint binaryMask=0u;
  for (int i=0;i<side;i++) {
    vec4 p=samples[i], w=weights(i);
    int j=int(clamp(round(15.0*dot(p-a,b*w)/max(dot(b,b*w),0.0001)),0.0,15.0));
    int r=int(clamp(round(3.0*dot((p-x).rgb,y.rgb)/max(dot(y.rgb,y.rgb),0.0001)),0.0,3.0));
    int h=int(clamp(round(3.0*(p.a-x.a)*y.a/max(y.a*y.a,0.0001)),0.0,3.0));
    vec4 u=floor(a+b*(float(W[j])/64.0)+0.5)-p;
    vec4 v=floor(x+y*(vec4(vec3(V[r]),V[h])/64.0)+0.5)-p;
    int m=int(clamp(round(7.0*dot((p-base).rgb,span.rgb)/max(dot(span.rgb,span.rgb),0.0001)),0.0,7.0));
    int n=int(clamp(round(3.0*(p.a-base.a)*span.a/max(span.a*span.a,0.0001)),0.0,3.0));
    vec4 e=floor(base+span*(vec4(vec3(U[m]),V[n])/64.0)+0.5)-p;
    error4+=dot(e*w,e)+crossing(p.a,p.a+e.a);
    err+=vec2(crossing(p.a,p.a+u.a),crossing(p.a,p.a+v.a));
    if (cut>0.0 && level>=3 && all(lessThan(origin+ivec2(i&3,i>>2),size))) {
      areas+=vec4(covered(p.a),covered(p.a+u.a),covered(p.a+v.a),covered(p.a+e.a));
      int sideOf=int(p.a>=cut*255.0);
      num[sideOf]++; means[sideOf]+=p.a;
      binaryMask|=uint(3*sideOf)<<(2*i);
    }
    uint digit=uint(m)<<((i&7)*3); if (i<8) steps.x|=digit; else steps.y|=digit;
    mask|=uint(n)<<(i*2);
    err+=vec2(dot(u*w,u),dot(v*w,v));
    uint bit=uint(j)<<((i&7)*4); if (i<8) indices.x|=bit; else indices.y|=bit;
    rgb|=uint(r)<<(i*2); alpha|=uint(h)<<(i*2);
  }
  if (forceMode==0 && cut>0.0 && level>=3) {
    vec3 diff=abs(areas.yzw-areas.xxx);
    float tolerance=areas.x*0.008;
    // Prefer a fitted palette. Keep a two-centroid alpha fallback for rare
    // small masks where no line preserves the thresholded alpha integral.
    if (diff.x>tolerance) err.x+=1e8;
    if (diff.z>tolerance) error4+=1e8;
    if (diff.y>tolerance && min(error4,err.x)>=1e8) {
      uvec2 endsA=uvec2(round(means/max(num,vec2(1))));
      X.a=endsA.x; Y.a=endsA.y; alpha=binaryMask; err.y=0.0;
    } else if (diff.y>tolerance) err.y+=1e8;
  }
#ifdef SMALL_NORMALS
  if(rotation!=0) err.x=1e30;
#endif
  score=min(err.x,min(err.y,error4));
  result=(forceMode==6 || (forceMode!=5 && err.x<=err.y)) ? mode6(A,B,indices) : mode5(X,Y,rgb,alpha);
  if (forceMode==4 || (forceMode==0 && error4<min(err.x,err.y))) result=mode4(L,H,mask,steps);
}
void main() {
  int k=(int(gl_FragCoord.y)-row0)*256+int(gl_FragCoord.x);
  if (k>=count) { result=uvec4(0); return; }
  int block=locate(k,1);
  ivec2 origin=startOf(block);
  vec4 sum=vec4(0), mean=vec4(0), lo=vec4(255), hi=vec4(0);
  float total=0.0;
  for (int i=0;i<side;i++) {
    ivec2 q=min(origin+ivec2(i&3,i>>2),size-1);
    vec4 p=original(q); visibility[i]=visibleAt(q,p);
    samples[i]=p; sum+=p; lo=min(lo,p); hi=max(hi,p);
    float w=visibility[i]; total+=w; mean+=w*p;
  }
  if (forceMode==0 && cut==0.0 && all(equal(lo,hi))) { uvec4 e=snap(lo); result=mode6(e,e,uvec2(0)); return; }
  sum/=16.0; mean/=total;
#ifdef SMALL_NORMALS
  float best=1e30;
  uvec4 winner=uvec4(0);
  for(int r=0;r<=rotations;r++) {
    rotation=r;
    if(r!=0) for(int i=0;i<side;i++) samples[i]=swapAxis(samples[i],r);
    float score;
    singleSubset(origin,swapAxis(sum,r),swapAxis(mean,r),swapAxis(lo,r),swapAxis(hi,r),score);
    if(r!=0) for(int i=0;i<side;i++) samples[i]=swapAxis(samples[i],r);
    if(score<best) {
      best=score;
      winner=result;
      winner.x|=uint(r)<<((winner.x&16u)!=0u ? 5 : 6);
    }
  }
  result=winner;
#else
  float best;
  singleSubset(origin,sum,mean,lo,hi,best);
#endif
}`,REFINE=BASE+`
uniform highp usampler2D trial;
// BC7 two-subset shapes, least significant bit at (0,0).
const uint shapes[64]=uint[64](
  0xccccu,0x8888u,0xeeeeu,0xecc8u,0xc880u,0xfeecu,0xfec8u,0xec80u,
  0xc800u,0xffecu,0xfe80u,0xe800u,0xffe8u,0xff00u,0xfff0u,0xf000u,
  0xf710u,0x008eu,0x7100u,0x08ceu,0x008cu,0x7310u,0x3100u,0x8cceu,
  0x088cu,0x3110u,0x6666u,0x366cu,0x17e8u,0x0ff0u,0x718eu,0x399cu,
  0xaaaau,0xf0f0u,0x5a5au,0x33ccu,0x3c3cu,0x55aau,0x9696u,0xa55au,
  0x73ceu,0x13c8u,0x324cu,0x3bdcu,0x6996u,0xc33cu,0x9966u,0x0660u,
  0x0272u,0x04e4u,0x4e40u,0x2720u,0xc936u,0x936cu,0x39c6u,0x639cu,
  0x9336u,0x9cc6u,0x817eu,0xe718u,0xccf0u,0x0fccu,0x7744u,0xee22u);
const int anchors[64]=int[64](
  15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,
  15,2,8,2,2,8,8,15,2,8,2,2,8,8,2,2,
  15,15,6,8,2,8,15,15,2,8,2,2,2,15,15,6,
  6,2,6,8,15,15,2,2,15,15,15,15,15,2,2,15);

uint bits(uvec4 b, int off, int n) {
  int i=off>>5, k=off&31;
  uint v=b[i]>>k;
  if(k+n>32) v|=b[(i+1)&3]<<(32-k);
  return v&((1u<<n)-1u);
}
uint idx(uvec4 b, int off, int n, int i) {
  return i==0 ? bits(b,off,n-1) : bits(b,off+i*n-1,n);
}
// Reconstruct the first pass score from the packed bytes, keeping one output per program.
float firstError(uvec4 b) {
  int mode=(b.x&16u)!=0u ? 4 : ((b.x&32u)!=0u ? 5 : 6);
  int n=mode==4 ? 5 : 7, m=mode==4 ? 6 : (mode==5 ? 8 : 7);
  int k=mode==6 ? 7 : 8;
  uvec4 a=uvec4(bits(b,k,n),bits(b,k+2*n,n),bits(b,k+4*n,n),bits(b,k+6*n,m));
  uvec4 z=uvec4(bits(b,k+n,n),bits(b,k+3*n,n),bits(b,k+5*n,n),bits(b,k+6*n+m,m));
  if(mode==6) { a=(a<<1)|bits(b,63,1); z=(z<<1)|bits(b,64,1); }
  else {
    a.rgb=(a.rgb<<(8-n))|(a.rgb>>(2*n-8)); z.rgb=(z.rgb<<(8-n))|(z.rgb>>(2*n-8));
    if(mode==4) { a.a=(a.a<<2)|(a.a>>4); z.a=(z.a<<2)|(z.a>>4); }
  }
  float err=0.0;
  for(int i=0;i<side;i++) {
    vec4 t;
    if(mode==6) t=vec4(W[idx(b,65,4,i)]);
    else if(mode==5) t=vec4(vec3(V[idx(b,66,2,i)]),V[idx(b,97,2,i)]);
    else t=vec4(vec3(U[idx(b,81,3,i)]),V[idx(b,50,2,i)]);
    vec4 value=floor(vec4(a)+(vec4(z)-vec4(a))*t/64.0+0.5);
#ifdef SMALL_NORMALS
    if(mode!=6) value=swapAxis(value,int(bits(b,mode+1,2)));
#endif
    vec4 e=value-samples[i];
    err+=dot(e*weights(i),e)+crossing(samples[i].a,samples[i].a+e.a);
  }
  return err;
}
vec4 axis(mat4 c) {
  vec4 v=c[0];
  if(dot(c[1],c[1])>dot(v,v)) v=c[1];
  if(dot(c[2],c[2])>dot(v,v)) v=c[2];
  if(dot(c[3],c[3])>dot(v,v)) v=c[3];
  v=c*v;
  return v/max(length(v),1e-8);
}
float residue(mat4 c) {
  vec4 v=axis(c);
  return max(0.0,c[0][0]+c[1][1]+c[2][2]+c[3][3]-dot(v,c*v));
}
// Estimate residual variance perpendicular to each subset's principal axis.
// Accumulate the second subset only. The first is the complement.
ivec2 shortlist() {
  vec4 sum=vec4(0);
  mat4 total=mat4(0);
  vec4 local[16];
  for(int i=0;i<side;i++) {
    vec4 d=(samples[i]-128.0)*sqrt(weights(i));
    local[i]=d; sum+=d; total+=outerProduct(d,d);
  }
  vec2 score=vec2(1e20);
  ivec2 best=ivec2(0);
  for(int j=0;j<side*4;j++) {
    uint mask=shapes[j];
    vec4 a=vec4(0);
    mat4 s=mat4(0);
    float n=0.0;
    for(int i=1;i<side;i++) {
      if((mask&(1u<<i))==0u) continue;
      vec4 d=local[i]; n+=1.0; a+=d; s+=outerProduct(d,d);
    }
    vec4 b=sum-a;
    float r=residue(s-outerProduct(a,a)*(1.0/n))+residue(total-s-outerProduct(b,b)*(1.0/(16.0-n)));
    if(r<score.x) { score=vec2(r,score.x); best=ivec2(j,best.x); }
    else if(r<score.y) { score.y=r; best.y=j; }
  }
  return best;
}
void pushBits(inout uvec4 b,inout int off,uint x,int n) {
  int i=off>>5, k=off&31;
  b[i]|=x<<k;
  if(k+n>32) b[(i+1)&3]|=x>>(32-k);
  off+=n;
}
// Choose between the two allowed low bits after quantizing and expanding.
// Mode 1 shares one bit across BOTH RGB endpoints of a subset.
void ends(inout vec4 a,inout vec4 b,int mode) {
  int n=mode==1 ? 7 : (mode==3 ? 8 : 6);
  float f=float((1<<n)-1);
  vec4 x=clamp(a,0.0,255.0),y=clamp(b,0.0,255.0);
  vec4 w=vec4(1,1,1,mode==7 ? (cut>0.0 ? 2.0 : 1.4) : 0.0);
  vec2 prev=vec2(1e20);
  for(int p=0;p<2;p++) {
    ivec4 u=ivec4(clamp(round((x*(f/255.0)-float(p))*0.5)*2.0,0.0,f-1.0))+p;
    ivec4 v=ivec4(clamp(round((y*(f/255.0)-float(p))*0.5)*2.0,0.0,f-1.0))+p;
    vec4 l=vec4((u<<(8-n))|(u>>(2*n-8))), h=vec4((v<<(8-n))|(v>>(2*n-8)));
    vec2 cost=vec2(dot(w*(x-l),x-l),dot(w*(y-h),y-h));
    if(mode==1) cost=vec2(cost.x+cost.y);
    if(cost.x<prev.x) a=l;
    if(cost.y<prev.y) b=h;
    prev=min(prev,cost);
  }
  if(mode!=7) { a.a=255.0; b.a=255.0; }
}
// Store indices densely as four-bit digits until we know the two anchor directions.
ivec2 room;
void subset(uint mask,int anchor,int mode,out uvec4 low,out uvec4 high,out uvec2 digits,out float err) {
  vec4 mean=vec4(0),weight=vec4(0);
  for(int i=0;i<side;i++) {
    if((mask&(1u<<i))==0u) continue;
    vec4 p=samples[i], w=weights(i);
    mean+=p*w; weight+=w;
  }
  mean/=weight;
  mat4 c=mat4(0);
  for(int i=0;i<side;i++) {
    if((mask&(1u<<i))==0u) continue;
    vec4 p=samples[i], d=(p-mean)*sqrt(weights(i));
    c+=outerProduct(d,d);
  }
  vec4 v=axis(c)/sqrt(weight);
  float l=0.0,h=0.0;
  for(int i=0;i<side;i++) {
    if((mask&(1u<<i))==0u) continue;
    vec4 p=samples[i],w=v*weights(i);
    float f=dot(p-mean,w)/max(dot(v,w),1e-7);
    l=min(l,f); h=max(h,f);
  }
  vec4 a=mean+v*l,b=mean+v*h;
  uint last=mode==1 ? 7u : 3u;
  bool flip=false;
  err=1e20; digits=uvec2(0); low=high=uvec4(0);
  for(int passNo=0;passNo<side/8+1;passNo++) {
    ends(a,b,mode);
    vec4 aa=vec4(0),ab=aa,bb=aa,pa=aa,pb=aa,d=b-a;
    uvec2 code=uvec2(0);
    float score=0.0; vec2 area=vec2(0);
    bool rev=false;
    for(int i=0;i<side;i++) {
      if((mask&(1u<<i))==0u) continue;
      vec4 p=samples[i],w=weights(i);
      float f=dot(p-a,d*w)/max(dot(d,d*w),1e-7);
      uint k=uint(round(clamp(f,0.0,1.0)*float(last)));
      float t=float(mode==1 ? U[k] : V[k])/64.0, u=1.0-t;
      vec4 e=floor(a+d*t+0.5)-p;
      score+=dot(e*w,e)+crossing(p.a,p.a+e.a);
      if(cut>0.0 && level>=3 && all(lessThan(ivec2(i&3,i>>2),room))) area+=vec2(covered(p.a),covered(p.a+e.a));
      aa+=w*u*u; ab+=w*u*t; bb+=w*t*t; pa+=p*w*u; pb+=p*w*t;
      if(i==anchor) rev=k>last/2u;
      code[i>>3]|=k<<((i&7)*4);
    }
    if(abs(area.x-area.y)>0.008*area.x) score+=1e8;
    if(score<err) {
      err=score; low=uvec4(a); high=uvec4(b); digits=code; flip=rev;
    }
    vec4 det=aa*bb-ab*ab,inv=1.0/max(det,vec4(1e-7));
    a=mix(a,(pa*bb-pb*ab)*inv,greaterThan(det,vec4(1e-6)));
    b=mix(b,(pb*aa-pa*ab)*inv,greaterThan(det,vec4(1e-6)));
  }
  if(flip) {
    uvec4 q=low; low=high; high=q;
    digits=~digits;
  }
}
uvec4 encode(int shape,int mode,uvec4 a,uvec4 b,uvec4 x,uvec4 y,uvec2 s,uvec2 t) {
  int n=mode==1 ? 6 : (mode==3 ? 7 : 5), k=mode+7;
  uvec4 code=uvec4((1u<<mode)|(uint(shape)<<(mode+1)),0,0,0);
  int bitsPer=mode==1 ? 3 : 2;
  for(int c=0;c<(mode==7 ? 4 : 3);c++) {
    pushBits(code,k,a[c]>>(8-n),n); pushBits(code,k,b[c]>>(8-n),n);
    pushBits(code,k,x[c]>>(8-n),n); pushBits(code,k,y[c]>>(8-n),n);
  }
  int shift=7-n;
  pushBits(code,k,(a.x>>shift)&1u,1);
  if(mode!=1) pushBits(code,k,(b.x>>shift)&1u,1);
  pushBits(code,k,(x.x>>shift)&1u,1);
  if(mode!=1) pushBits(code,k,(y.x>>shift)&1u,1);
  for(int i=0;i<side;i++) {
    uint m=(shapes[shape]&(1u<<i))==0u ? s[i>>3] : t[i>>3];
    int len=bitsPer-int(i==0 || i==anchors[shape]);
    pushBits(code,k,(m>>((i&7)*4))&((1u<<len)-1u),len);
  }
  return code;
}
void main() {
  int k=(int(gl_FragCoord.y)-row0)*256+int(gl_FragCoord.x);
  if(k>=count) { result=uvec4(0); return; }
  result=texelFetch(trial,ivec2(gl_FragCoord.xy),0);
  int block=locate(k,1);
  ivec2 origin=startOf(block);
  room=size-origin;
  bool opaque=true;
  for(int i=0;i<side;i++) {
    ivec2 q=min(origin+ivec2(i&3,i>>2),size-1);
    vec4 p=original(q); visibility[i]=visibleAt(q,p);
    samples[i]=p;
    opaque=opaque && p.a==255.0;
  }
  float best=firstError(result);
  if(forceMode!=0) best=1e20;
  if(best<128.0) return;
  ivec2 ids=shortlist();
  for(int j=0;j<(forceMode!=0 || !opaque ? 2 : 4);j++) {
    int id=ids[j&1];
    int mode=forceMode!=0 ? forceMode : (!opaque ? 7 : (j<2 ? 1 : 3));
    uint mask=shapes[id];
    uvec4 end0[2],end1[2]; uvec2 ix[2];
    float e=0.0;
    for(int s=0;s<side/8;s++) {
      float part;
      subset(s==0 ? ~mask : mask,s==0 ? 0 : anchors[id],mode,end0[s],end1[s],ix[s],part);
      e+=part;
    }
    if(e<best) {
      best=e;
      result=encode(id,mode,end0[0],end1[0],end0[1],end1[1],ix[0],ix[1]);
    }
  }
}`;var median=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];function costs(groups){let points=groups.map(g=>[median(g.map(x=>x[0])),median(g.map(x=>x[1]))]),slopes=[];for(let[a,x]of points)for(let[b,y]of points)b>a&&slopes.push((y-x)/(b-a));let unit=median(slopes),[n,ms]=points.reduce((p,q)=>q[0]>p[0]?q:p),fixed=unit>0?Math.max(0,Math.min(ms,median(points.map(([k,t])=>t-unit*k)))):0,noisy=!(unit>0)||fixed>ms/2;return noisy?{fixed:0,unit:ms/n,points,noisy}:{fixed,unit:Math.max((ms-fixed)/n,unit,1e-6),points,noisy}}function meter(gl,timer,stats2){let sample,turn=0,scale=1,groups=[[],[],[]],recent=[],model=stats2.model={source:timer?"timer":"fence",samples:0,skips:0},price=n=>model.fixed+n*model.unit*scale,blanks=[],misses=0,unset=0,weight=0;function poll(){let s=sample;if(!s)return;let ms;if(s.q){if(!gl.getQueryParameter(s.q,gl.QUERY_RESULT_AVAILABLE))return setTimeout(poll,8);ms=gl.getQueryParameter(s.q,gl.QUERY_RESULT)/1e6,gl.deleteQuery(s.q),gl.getParameter(timer.GPU_DISJOINT_EXT)&&(ms=0)}else{let state=gl.clientWaitSync(s.sync,0,0);if(state===gl.TIMEOUT_EXPIRED)return setTimeout(poll,1);gl.deleteSync(s.sync),ms=state===gl.WAIT_FAILED?0:performance.now()-s.start}if(sample=null,ms>0){if(!s.n){s.q||blanks.push(ms);return}if(!s.q&&blanks.length&&(ms=Math.max(ms-median(blanks),.1)),stats2.gpuMs+=ms-s.estimate,model.samples++,model.measuredMs=(model.measuredMs||0)+ms,ms>(model.maxMs||0)&&(model.maxMs=ms,model.peak=[s.step,s.sheet,s.n]),ms>6&&(model.over6=(model.over6||0)+1,model.over6<=32&&(model.spikes||=[]).push([s.step,s.sheet,s.n,+ms.toFixed(3)])),model.unit){if(s.n<64||s.n<512&&ms>price(s.n))return;if(recent.push((ms-model.fixed)/s.n),recent.length>15&&recent.shift(),recent.length>=5){let sorted=recent.slice().sort((a,b)=>a-b),cost=sorted[sorted.length>>2];scale=model.scale=Math.max(.125,Math.min(8,cost/model.unit)),model.medianUs=sorted[sorted.length>>1]*1e3}}else{let g=groups[s.i];g.push([s.n,ms]),g.length===5&&s.i===2&&(Object.assign(model,costs(groups)),stats2.gpuMs+=unset*model.fixed+weight*model.unit)}}}function begin(n){let i=groups.findIndex(g=>g.length<5);if(sample||model.unit&&(++turn%8||n<64))return(actual=n)=>{model.unit?stats2.gpuMs+=price(actual):(unset++,weight+=actual)};let q=timer&&gl.createQuery(),s=sample={q,n,i,start:performance.now(),sheet:stats2.at,step:stats2.steps};return q&&gl.beginQuery(timer.TIME_ELAPSED_EXT,q),(actual=n)=>{if(s.n=actual,s.estimate=model.unit?price(actual):0,stats2.gpuMs+=s.estimate,q)gl.endQuery(timer.TIME_ELAPSED_EXT);else{if(s.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),!s.sync)throw Error("timing fence");gl.flush()}setTimeout(poll,q?12:0)}}function size(ms){if(!timer&&blanks.length<5)return sample||begin(0)?.(),0;if(!model.unit){let i=groups.findIndex(g=>g.length<5);return[256,1024,4096][i]*(ms<1?.25:ms<3?.5:1)}if(ms<3*model.fixed&&++model.skips&1)return 0;let blocks=(ms-model.fixed)/(model.unit*scale);if(blocks<16||ms>=1&&blocks<64){if(++misses===120&&(misses=0,!sample)){for(let g of groups)g.length=0;recent.length=0,blanks.length=0,scale=model.scale=1,model.unit=0,model.retests=(model.retests||0)+1,unset=weight=0}return 0}return misses=0,Math.max(0,Math.min(16384,16*Math.floor(blocks/16)))}function close(){sample?.q&&gl.deleteQuery(sample.q),sample?.sync&&gl.deleteSync(sample.sync),sample=null}return{begin,size,close}}var HEAD=`
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DArray;
uniform sampler2D sheet;
uniform sampler2DArray stack;
uniform int stamp, row0, level0, layer, first, count, levels, srgb, side;
uniform ivec2 dims;
uniform float cut;
uniform sampler2DArray maskStack;
uniform int maskLevel;
layout(location=0) out uvec4 result;
ivec2 size;
int level;
int width4() { return (size.x + 3) >> 2; }
int blocks() { return width4() * ((size.y + 3) >> 2); }
ivec2 startOf(int k) { return 4 * ivec2(k % width4(), k / width4()); }
vec4 bytes(vec4 p) {
  if (srgb != 0) p.rgb = mix(12.92 * p.rgb, 1.055 * pow(p.rgb, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), p.rgb));
  return floor(p * 255.0 + 0.5);
}
vec4 original(ivec2 q) {
  return bytes(layer < 0 ? texelFetch(sheet, q, level) : texelFetch(stack, ivec3(q,layer), level));
}
float visibleAt(ivec2 q, vec4 p) {
  float a=cut>0.0 ? p.a/255.0 : 1.0;
  if (maskLevel>0) a=texelFetch(maskStack,ivec3(q,layer),level+maskLevel-1).a;
  return max(0.02,a);
}
// Last group of each mip is short. No padding crosses into the next mip.
int locate(int k, int group) {
  level = level0; size = max(dims >> level, ivec2(1));
  k += first;
  while (level < levels - 1) {
    int n = (blocks() + group - 1) / group;
    if (k < n) break;
    k -= n; level++; size = max(size >> 1, ivec2(1));
  }
  return k * group;
}`,CHECK=`
uniform sampler2D testSheet;
uniform sampler2DArray testStack;
uniform int depth;
void main() {
  int k=(int(gl_FragCoord.y)-row0)*256+int(gl_FragCoord.x);
  if (k>=count) { result=uvec4(0); return; }
  // A failed storage request can return black, even for a black source.
  if (layer<0 ? any(notEqual(textureSize(testSheet,0),dims)) :
      any(notEqual(textureSize(testStack,0),ivec3(dims,depth)))) { result=uvec4(0); return; }
  int base=locate(k/2,16);
  uvec3 sum=uvec3(0);
  uint total=0u, pixels=0u;
  uvec2 area=uvec2(0);
  int n=min(side,blocks()-base);
  for (int j=0;j<n;j++) {
    ivec2 o=startOf(base+j);
    for (int i=0;i<side;i++) {
      ivec2 q=o+ivec2(i&3,i>>2);
      if (any(greaterThanEqual(q,size))) continue;
      vec4 p=original(q);
      uint w=uint(round(255.0*visibleAt(q,p)));
      total+=w; pixels++;
      vec4 raw=layer<0 ? texelFetch(testSheet,q,level) : texelFetch(testStack,ivec3(q,layer),level);
      vec4 t=bytes(raw), e=p-t;
      sum+=uvec3(e.rgb*e.rgb)*w;
      area+=uvec2(step(vec2(cut*255.0),vec2(p.a,t.a))*vec2(p.a,t.a));
    }
  }
  result=k%2==0 ? uvec4(sum,total) : uvec4(area,pixels,uint(stamp));
}`,opts=new URLSearchParams(globalThis.location?.search),enabled=opts.get("squeeze")!=="0",now=()=>performance.now(),seen=new WeakSet,queue=[],stats={state:enabled?"waiting":"off",saved:0,live:0,plain:0,pending:0,peak:0,workBytes:0,done:0,blocks:0,strips:0,steps:0,longest:0,over1:0,over4:0,cpuMs:0,gpuMs:0,pictures:[],errors:[],spikes:[]},engine,stopped=!enabled,running,round=x=>Math.round(x*1e3)/1e3;function*batches(job,limit=()=>16384){let{width,height,depth,levels}=job;for(let z=0;z<depth;z++){let batch;for(let l=0;l<levels;l++){let w=Math.max(1,width>>l),heightL=Math.max(1,height>>l),bw=Math.ceil(w/4),rows=Math.ceil(heightL/4),align=16/Math.min(16,bw&-bw);for(let row=0;row<rows;){let cap=limit(),step=Math.max(1,Math.floor(cap/bw/align))*align;if(bw>cap&&!(bw&15)){batch&&(yield batch,batch=null);for(let col=0;col<bw;){let n=Math.min(limit(),bw-col),x=4*col;yield{z,l,first:row*bw+col,count:n,check:2*(n/16),parts:[{l,w:Math.min(w-x,n*4),h:Math.min(heightL-row*4,4),x,row,bw:n,stride:bw,bh:1,offset:0}]},col+=n}row++;continue}let bh=Math.min(step,rows-row),blocks=bw*bh,h=Math.min(heightL-row*4,bh*4);if(batch&&batch.count+blocks>cap){yield batch,batch=null;continue}batch||={z,l,first:row*bw,count:0,check:0,parts:[]},batch.parts.push({l,w,h,row,rows,bw,bh,offset:batch.count*16}),batch.count+=blocks,batch.check+=2*Math.ceil(blocks/16),row+=bh,row<rows&&(yield batch,batch=null)}}batch&&(yield batch)}}function squeeze(picture,name,kind="color",cut=0,mask=null,ready=null){let rt=picture?.isWebGLRenderTarget?picture:null,t=rt?rt.texture:picture;if(stopped||kind==="light"||name==="barkN"||name.endsWith("/clay_roof_tiles-normal.webp")||!t||seen.has(t)||t.type!==THREE.UnsignedByteType||t.format!==THREE.RGBAFormat||t.isCompressedTexture||!t.generateMipmaps||t.mipmaps?.length||t.isCubeTexture||t.magFilter!==THREE.LinearFilter||t.minFilter!==THREE.LinearMipmapLinearFilter)return;let{width,height,depth=1}=t.image||{};if(!width||!height||width%4||height%4||width*height*depth<65536||width>4096||height>4096)return;seen.add(t);let levels=1+Math.floor(Math.log2(Math.max(width,height))),bytes=0,plain=0;for(let i=0;i<levels;i++){let w=Math.max(1,width>>i),h=Math.max(1,height>>i);bytes+=Math.ceil(w/4)*Math.ceil(h/4)*16*depth,plain+=w*h*4*depth}mask&&(mask.image.depth!==depth||mask.image.height/height!==mask.image.width/width)&&(mask=null),stats.state==="idle"&&(stats.state="waiting");let job={t,rt,name,kind,cut,ready,mask,maskVersion:mask?.version,maskLevel:mask?1+Math.log2(mask.image.width/width):0,width,height,depth,levels,bytes,plain,version:t.version,array:!!t.isDataArrayTexture};stats.plain+=plain;let owner=rt||t,disposed=()=>{stats.plain-=plain,owner.removeEventListener("dispose",disposed)};owner.addEventListener("dispose",disposed),job.cancel=()=>{job.gone=!0},owner.addEventListener("dispose",job.cancel),mask?.addEventListener("dispose",job.cancel),queue.push(job),queue.sort((a,b)=>b.plain-b.bytes-(a.plain-a.bytes))}function compressor(r,low){let gl=r.getContext();if(!gl.getExtension("EXT_texture_compression_bptc")||!gl.getExtension("KHR_parallel_shader_compile"))return stats.state="unsupported",null;let timer=gl.getExtension("EXT_disjoint_timer_query_webgl2");stats.timer=!!timer;let clock=meter(gl,timer,stats),serial=0,worker=new Worker(new URL("./render-squeeze-worker.js",import.meta.url),{type:"module",name:"squeeze"});worker.onerror=()=>fail("sampler worker"),worker.onmessageerror=()=>fail("sampler answer"),worker.onmessage=({data})=>{if(!(!running||running.id!==data.id)){if(data.error)return fail(data.error);running.result=data.result}};let aniso=gl.getExtension("EXT_texture_filter_anisotropic"),target=new THREE.WebGLRenderTarget(256,128,{format:THREE.RGBAIntegerFormat,type:THREE.UnsignedIntType,internalFormat:"RGBA32UI",minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:!1,generateMipmaps:!1}),trial=target.clone(),plane=new THREE.PlaneGeometry(2,2),eye2=new THREE.Camera,uniforms={};for(let key of["forceMode","rotations","maskStack","maskLevel","trial","depth","sheet","stack","testSheet","testStack","stamp","row0","level0","layer","first","count","levels","srgb","side","dims","cut"])uniforms[key]={value:null};uniforms.forceMode.value=0,uniforms.trial.value=trial.texture,uniforms.side.value=16,uniforms.dims.value=new THREE.Vector2;let programs=[PACK,REFINE,CHECK].map(body=>{let fragmentShader=HEAD+(low&&(body===PACK||body===REFINE)?`
#define SMALL_NORMALS
`:"")+body,material=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,uniforms,depthTest:!1,depthWrite:!1,blending:THREE.NoBlending,toneMapped:!1,fragmentShader,vertexShader:"in vec3 position; void main(){ gl_Position=vec4(position.xy,0.0,1.0); }"}),mesh=new THREE.Mesh(plane,material),scene=new THREE.Scene;return mesh.frustumCulled=!1,scene.add(mesh),scene});function offscreen(fn,where=target){let was=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel(),clear=r.autoClear;try{return r.autoClear=!1,r.setRenderTarget(where),fn()}finally{r.setRenderTarget(was,face,mip),r.autoClear=clear}}async function warm(){let start=now();await Promise.all(programs.map((scene,i)=>offscreen(()=>r.compileAsync(scene,eye2),i?target:trial)));let pixels=new Uint8Array(16384*4*2).fill(143);for(let array of[!1,!0])for(let srgb of[!1,!0]){let t=array?new THREE.DataArrayTexture(pixels,128,128,2):new THREE.DataTexture(pixels.subarray(0,pixels.length/2),128,128);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace,t.generateMipmaps=t.needsUpdate=!0,t.minFilter=THREE.LinearMipmapLinearFilter,t.anisotropy=4;let j={t,array,width:128,height:128,depth:array?2:1,levels:8,cut:array?0:.42,mask:array?t:null,maskLevel:+array,name:array?"leafN":""};try{r.initTexture(t),allocate(j,!0);let b=batches(j,()=>256).next().value;offscreen(()=>draw(j,b,!1)),gl.flush();let until=now()+4e3;for(;!ready(b);){if(now()>until)throw Error("warm-up timeout");await pause(8)}offscreen(()=>{upload(j,b),draw(j,b,!0)})}finally{finish(j),t.dispose()}}stats.workBytes=1048576,stats.warmMs=round(now()-start)}function bind(j,fn){r.state.activeTexture(gl.TEXTURE0),r.state.bindTexture(j.type,j.handle);try{fn(j.type)}finally{r.state.unbindTexture()}}function allocate(j,rehearse=!1){let{t,width,height,depth,array,levels}=j;if(j.old=r.properties.get(t).__webglTexture,j.mask&&(j.maskHandle=r.properties.get(j.mask).__webglTexture),!j.old||j.mask&&!j.maskHandle){j.gone=!0;return}if(j.handle=gl.createTexture(),!j.handle)throw Error("no texture");j.srgb=t.colorSpace===THREE.SRGBColorSpace,j.format=j.srgb?36493:36492,j.type=array?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D;let wrap=v=>v===THREE.RepeatWrapping?gl.REPEAT:v===THREE.MirroredRepeatWrapping?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;bind(j,k=>{array?timed("storage3D",()=>gl.texStorage3D(k,levels,j.format,width,height,depth)):timed("storage2D",()=>gl.texStorage2D(k,levels,j.format,width,height)),gl.texParameteri(k,gl.TEXTURE_WRAP_S,wrap(t.wrapS)),gl.texParameteri(k,gl.TEXTURE_WRAP_T,wrap(t.wrapT)),array&&gl.texParameteri(k,gl.TEXTURE_WRAP_R,wrap(t.wrapR)),gl.texParameteri(k,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR),gl.texParameteri(k,gl.TEXTURE_MAG_FILTER,gl.LINEAR),aniso&&t.anisotropy>1&&gl.texParameterf(k,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,r.capabilities.getMaxAnisotropy()))}),j.alias=array?new THREE.DataArrayTexture:new THREE.Texture,j.alias.isRenderTargetTexture=!0,r.properties.get(j.alias).__webglTexture=j.handle,j.pending=[],j.reading=0,j.checks=[],j.rows=0,!rehearse&&(j.id=++serial,worker.postMessage({id:j.id,begin:{cut:j.cut,kind:j.kind,name:j.name,pixels:j.plain/4}}),stats.pending=j.bytes,stats.peak=Math.max(stats.peak,j.bytes),j.strips=batches(j,()=>cap),stats.at=j.name)}let stamp=0;function draw(j,b,verify){let n=verify?b.check:b.count,rows=Math.ceil(n/256);uniforms.sheet.value=j.array?null:j.t,uniforms.stack.value=j.array?j.t:null,uniforms.rotations.value=low&&j.name==="leafN"?3:0,uniforms.maskLevel.value=j.maskLevel,uniforms.maskStack.value=j.mask,uniforms.testSheet.value=j.array?null:j.alias,uniforms.testStack.value=j.array?j.alias:null,uniforms.depth.value=j.depth,uniforms.level0.value=b.l,uniforms.levels.value=j.levels,uniforms.layer.value=j.array?b.z:-1,uniforms.srgb.value=+j.srgb,uniforms.cut.value=j.cut,uniforms.first.value=verify?b.first/16:b.first,uniforms.count.value=n,uniforms.dims.value.set(j.width,j.height);function pass(index,rt,y){if(rt.viewport.set(0,y,256,rows),uniforms.row0.value=y,r.setRenderTarget(rt),!patient(()=>r.render(programs[index],eye2)))throw Error("program not ready")}if(verify){j.rows+rows>64&&flushChecks(j),uniforms.stamp.value=b.stamp=++stamp,pass(2,target,64+j.rows),j.checks.push([{stamp,parts:b.parts,z:b.z,check:b.check},j.rows*1024]),j.rows+=rows;return}pass(0,trial,0),pass(1,target,0);let buffer=gl.createBuffer();if(!buffer)throw Error("no block buffer");b.buffer=buffer,j.pending.push(b);try{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buffer),gl.bufferData(gl.PIXEL_PACK_BUFFER,4096*rows,gl.STREAM_READ),gl.readPixels(0,0,256,rows,gl.RGBA_INTEGER,gl.UNSIGNED_INT,0)}finally{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)}if(b.fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),!b.fence)throw Error("no block fence")}function flushChecks(j){let checks=j.checks,out=new Uint32Array(j.rows*1024),buffer=gl.createBuffer();if(!buffer)throw Error("no check buffer");gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buffer);try{gl.bufferData(gl.PIXEL_PACK_BUFFER,out.byteLength,gl.STREAM_READ),gl.readPixels(0,64,256,j.rows,gl.RGBA_INTEGER,gl.UNSIGNED_INT,0)}finally{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)}j.checks=[],j.rows=0,j.reading++,queueMicrotask(()=>answer(gl,buffer,out).then(data=>{j.gone||worker.postMessage({id:j.id,checks,data},[data.buffer]),j.reading--}).catch(fail))}function upload(j,b){gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,b.buffer);try{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!1),gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),bind(j,k=>{for(let{l,w,h,x=0,row,bw,bh,offset}of b.parts)j.array?gl.compressedTexSubImage3D(k,l,x,row*4,b.z,w,h,1,j.format,bw*bh*16,offset):gl.compressedTexSubImage2D(k,l,x,row*4,w,h,j.format,bw*bh*16,offset)})}finally{gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,null)}}function ready(b){let status=gl.clientWaitSync(b.fence,0,0);if(status===gl.WAIT_FAILED)throw Error("block fence");return status!==gl.TIMEOUT_EXPIRED}function drop(b){b.fence&&gl.deleteSync(b.fence),gl.deleteBuffer(b.buffer)}function finish(j,accept=!1){(j.rt||j.t).removeEventListener("dispose",j.cancel),j.mask?.removeEventListener("dispose",j.cancel),j.gone=!0;for(let b of j.pending||[])drop(b);j.alias&&r.properties.remove(j.alias);for(let key of["maskStack","sheet","stack","testSheet","testStack"])uniforms[key].value=null;if(accept){let released=function(){stats.live-=saved,stats.mib=round(stats.live/1048576),owner.removeEventListener("dispose",released)},prop=r.properties.get(j.t);if(prop.__webglTexture=j.handle,prop.__bc7Bytes=j.bytes,j.rt){let rt=r.properties.get(j.rt);gl.deleteFramebuffer(rt.__webglFramebuffer),rt.__webglFramebuffer=null}gl.deleteTexture(j.old);let saved=j.plain-j.bytes;stats.saved+=saved,stats.live+=saved;let owner=j.rt||j.t;owner.addEventListener("dispose",released)}else j.handle&&gl.deleteTexture(j.handle);stats.pending=0,stats.mib=round(stats.live/1048576),running=null}let cap;function step(ms){if(!running){let i=queue.findIndex(j2=>j2.gone||!j2.ready||j2.ready());if(i<0)return wait("baking");running=queue.splice(i,1)[0]}let j=running;if(j.gone||j.version!==j.t.version||j.mask?.version!==j.maskVersion||j.old&&r.properties.get(j.t).__webglTexture!==j.old||j.old&&j.mask&&r.properties.get(j.mask).__webglTexture!==j.maskHandle)return finish(j);if(!j.old)return timed("allocate",()=>allocate(j));let b=j.pending[0];if(b&&!ready(b)){if(j.done||j.pending.length>=2)return wait("fence");b=null}if(b||!j.done){if(!b&&j.reading>=2)return wait("answers");if(cap=Math.min(low?4096:8192,clock.size(ms)),!cap)return wait("fixed cost");let t=now(),check=b?b.count:0;check>cap&&(cap=16*Math.floor((5*cap-check)/64));let fit=!j.done&&j.reading<2&&cap>=16,n=0,endTimer=clock.begin((4*(fit?cap:0)+check)/5);try{offscreen(()=>{if(b&&(timed(b.first===0&&!b.l?"firstLayer":"upload",()=>upload(j,b)),drop(b),j.pending.shift(),timed("check",()=>draw(j,b,!0))),fit&&(!b||now()-t<.55)){let next=j.strips.next();j.done=next.done,j.done||(n=next.value.count,stats.strips++,timed("fit",()=>draw(j,next.value,!1)))}})}finally{endTimer((4*n+check)/5)}if(stats.blocks+=n,now()-t>.6)return}if(j.done&&!j.pending.length&&j.rows)return timed("read",()=>offscreen(()=>flushChecks(j)));if(j.done&&!j.pending.length&&!j.reading){if(!j.sent){worker.postMessage({id:j.id}),j.sent=now();return}if(!j.result){if(now()-j.sent>15e3)throw Error("sampler timeout");return wait("worker")}let q=j.result,swap=[r.info.programs.length,GATE.left];timed(q.ok?"swap":"reject",()=>finish(j,q.ok)),swap.push(r.info.programs.length,GATE.left),stats.pictures.push({name:j.name,bytes:j.bytes,plain:j.plain,swap,...q}),stats.done++,stats.end=round(now()),queue.length||(stats.state="idle")}}return{warm,step,abort(){clock.close(),worker.terminate(),running&&finish(running)}}}function fail(e){stopped||(stopped=!0,stats.state="paused",stats.wait=String(e),stats.errors.push(String(e)),engine?.abort(),clearQueue())}function clearQueue(){for(let j of queue)(j.rt||j.t).removeEventListener("dispose",j.cancel),j.mask?.removeEventListener("dispose",j.cancel);queue.length=0}function wait(reason){stats.wait=reason}function timed(name,fn){let t=now();try{return fn()}finally{let ms=now()-t;ms>longestPart&&(longestPart=ms,phase=name)}}var phase,longestPart,eye,rotation,fov,moved=0,arrived=0,tier;async function warmSqueeze(r,device){if(tier=device.tier,stopped||device.mobile||device.phone||tier==="phone"){stopped=!0,stats.state="off";return}try{if(engine=compressor(r,tier==="low"),!engine){stopped=!0,clearQueue();return}r.domElement.addEventListener("webglcontextlost",()=>fail("context lost"),{once:!0}),await engine.warm()}catch(e){fail(e)}}function squeezeStep(flying,busy,cover,full){let c=globalThis.__cl;if(c.squeeze=stats,stopped)return;let start=now(),p=c.purse,camera=c.camera;if(!cover&&stats.entered==null&&(stats.entered=start,arrived=start),cover&&stats.entered!=null)return wait("level");if(tier!==c.deviceTier.tier)return fail("tier changed");if(flying)return arrived=start,wait("flight");if(full&&!cover)return wait("card");if(document.hidden)return wait("hidden");if(stats.pause)return wait("off");if(!running&&!queue.length)return stats.state="idle",wait("sheets");if(camera&&(eye||(eye=camera.position.clone(),rotation=camera.quaternion.clone()),(eye.distanceToSquared(camera.position)>1e-8||1-Math.abs(rotation.dot(camera.quaternion))>1e-12||camera.fov!==fov)&&(moved=start,eye.copy(camera.position),rotation.copy(camera.quaternion),fov=camera.fov)),!cover&&(start-arrived<5e3||p.last-p.fast<5e3))return wait("arrival");if(busy||cover&&Object.values(p.busy).some(Boolean))return wait("builders");let free=p.limit-p.free-p.had;if(free<1)return wait("purse");let still=start-moved>=1500||document.getElementById("handbook")?.open,gear=cover?"cover":still?"still":"moving",ms=cover?3.5:still?Math.min(3,free/4):.7;stats.gear=gear,stats.wait=null,longestPart=0,phase="schedule";try{stats.state="working",stats.steps++,engine.step(ms)}catch(e){fail(e)}finally{let elapsed=round(now()-start);stats.cpuMs+=elapsed,elapsed>1&&stats.over1++,elapsed>4&&++stats.over4<=32&&stats.spikes.push([stats.steps,stats.at,phase,elapsed]),elapsed>stats.longest&&(stats.slow=[stats.steps,stats.at,elapsed,phase,gear],stats.longest=elapsed)}return!0}export{squeeze,warmSqueeze,squeezeStep};
