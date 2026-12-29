import"./quick.js";
import{fetchBuffer,letGo}from"./chunk-S7NQCGDA.js";import{staticAnimal}from"./chunk-4GIFP4C7.js";import*as THREE from"three";var V4=(a,w=0)=>new THREE.Vector4(a[0],a[1],a[2],a[3]??w),manifest=null,InsectKit=class{constructor(names,{base=new URL("../",import.meta.url).href,small=!1,skipNear=!1,unit=.001}={}){Object.assign(this,{names,base,small,skipNear,unit}),this.geo=new Map,this.skin=new Map}async load(renderer,job=async f=>f(),rank=1){manifest??=fetch(this.base+"models/animals/insects.json").then(r=>r.json());let j=await manifest;this.species=j.species;let pics=[...new Set(this.names.map(n=>j.species[n].picture))],dir=`${this.base}textures/animals/insects/${this.small?"s/":""}`,tex=async(file,srgb)=>{let b=await createImageBitmap(await fetchBuffer(file,rank,"blob"),{premultiplyAlpha:"none",colorSpaceConversion:"none"}),t=new THREE.Texture(b);return Object.assign(t,{flipY:!1,premultiplyAlpha:!1,generateMipmaps:!0,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:8,colorSpace:srgb?THREE.SRGBColorSpace:THREE.NoColorSpace,needsUpdate:!0}),await job(()=>renderer.initTexture(letGo(t))),t};return await Promise.all([...pics.map(async p=>this.skin.set(p,await Promise.all([tex(`${dir}${p}-c.webp`,!0),tex(`${dir}${p}-n.webp`,!1)]))),...this.names.map(async n=>{let b=await fetchBuffer(`${this.base}models/animals/${n}.bin.gz`,rank,"gzip");await job(()=>this.unpack(n,b))})]),this}unpack(name,buf){let out=[];for(let L of this.species[name].lods){if(this.skipNear&&!out.length){out.push(null);continue}let B=new Uint8Array(buf,L.at),n=L.n,o=0,d16=(count,stride,off,dst)=>{let v=0;for(let i=0;i<count;i++)v=v+(B[o+i]|B[o+count+i]<<8)&65535,dst[i*stride+off]=v;o+=count*2},q=new Uint16Array(n*3),uv=new Uint16Array(n*2),nn=new Int8Array(n*4),k=new Uint8Array(n*4),idx=new Uint16Array(L.t*3),p=new Float32Array(n*3);for(let c=0;c<3;c++)d16(n,3,c,q);for(let c=0;c<2;c++)d16(n,2,c,uv);for(let c=0;c<3;c++){for(let i=0;i<n;i++)nn[i*4+c]=B[o+i]<<24>>24;o+=n}for(let i=0;i<n;i++)k[i*4]=B[o+i]&15,k[i*4+1]=B[o+i]>>4,k[i*4+2]=B[o+n+i],k[i*4+3]=B[o+2*n+i];o+=3*n,d16(L.t*3,1,0,idx);for(let i=0;i<n;i++)for(let c=0;c<3;c++)p[i*3+c]=L.lo[c]+(L.hi[c]-L.lo[c])*q[i*3+c]/65535;let g=new THREE.InstancedBufferGeometry;g.setAttribute("position",new THREE.BufferAttribute(p,3)),g.setAttribute("aT",new THREE.BufferAttribute(uv,2,!0)),g.setAttribute("normal",new THREE.BufferAttribute(nn,4,!0)),g.setAttribute("aK",new THREE.BufferAttribute(k,4,!0)),g.setIndex(new THREE.BufferAttribute(idx,1)),staticAnimal(g),out.push(g)}this.geo.set(name,out)}geometry(name,lod=0){let s=this.geo.get(name)[lod],g=new THREE.InstancedBufferGeometry;for(let k in s.attributes)g.setAttribute(k,s.attributes[k]);return g.setIndex(s.index),g.boundingSphere=s.boundingSphere,g}uniforms(name){let S=this.species[name],[c,n]=this.skin.get(S.picture),L=S.limbs||[],z=[0,0,0],at=f=>Array.from({length:8},(_,i)=>L[i]?f(L[i]):V4(z)),w=S.wings||{},W=(a,i)=>V4(a&&a[i]||z);return{tSkinC:{value:c},tSkinN:{value:n},uUnit:{value:this.unit},uHip:{value:at(l=>V4(l.hip,l.phase))},uLen:{value:at(l=>V4(l.len,l.beta*Math.PI/180))},uStand:{value:at(l=>V4(l.stand,l.stride))},uTuck:{value:at(l=>V4(l.tuck,l.lift))},uPole:{value:at(l=>V4(l.pole,(l.toe||0)*Math.PI/180))},uNeck:{value:V4(S.head||z,(S.pitch||0)*Math.PI/180)},uWaist:{value:V4(S.tail||z,S.bend||0)},uJaw:{value:V4(S.jaw||z)},uHinge:{value:[0,1].map(i=>W(w.hinge,i))},uRest:{value:[0,1].map(i=>W(w.rest,i))},uBeat:{value:[0,1].map(i=>W(w.beat,i))}}}dispose(){for(let l of this.geo.values())for(let g of l)g?.dispose();for(let t of this.skin.values())for(let x of t)x.image.close?.(),x.dispose()}},INSECT_POSE=`
#ifndef LEGS
#define LEGS 6                               // the limbs after these are feelers (crabs: LEGS 8, SIDEWAYS)
#endif
uniform vec4 uHip[8], uLen[8], uStand[8], uTuck[8], uPole[8], uNeck, uWaist, uJaw; uniform float uUnit;
mat3 turnX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 turnY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 turnZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }
#ifdef WINGS
uniform vec4 uHinge[2], uRest[2], uBeat[2];   // rest: up, back, twist (radians); beat: half stroke, middle, lag (cycles), twist
#endif
void insectPose(inout vec3 p, inout vec3 n, vec4 k, vec4 gait, vec4 look, vec4 feel, vec4 wing, float t, float seed) {
  float bob = gait.y * 0.045 * sin(12.5664 * gait.x + 0.8) * uStand[4].w;                     // the body sinks and rises a little
  vec3 lift = vec3(0.0, bob, 0.0);
  mat3 H = turnY(look.x) * turnX(-look.y);
  if (k.x > 2.5 && k.x < 3.5) {                                                               // legs and feelers
    int i = int(k.y + 0.5); vec4 h = uHip[i], l = uLen[i], s = uStand[i], q = uTuck[i]; vec3 pole = uPole[i].xyz, up = vec3(0.0, 1.0, 0.0), F = s.xyz, B = h.xyz + lift;
    float side = h.x > 0.0 ? 1.0 : -1.0;
    if (i < LEGS) {
      float u = fract(gait.x + h.w + 0.02 * sin(seed * 91.0 + float(i) * 2.4)), on = 0.58, air = max(u - on, 0.0) / (1.0 - on);
      float along = u < on ? 0.5 - u / on : -0.5 + air * air * (3.0 - 2.0 * air), hop = sin(3.14159 * air);
      vec2 own = fract(sin(vec2(seed * 57.3 + float(i) * 12.9, seed * 113.1 + float(i) * 7.7)) * 4375.8) - 0.5;          // nobody stands quite alike
      F.xz += own * vec2(0.13, 0.20) * abs(s.x);
#ifdef SIDEWAYS
      F += vec3(s.w * along, q.w * hop, 0.0) * gait.y;
#else
      F += vec3(-side * 0.10 * s.w * hop, q.w * hop, s.w * along) * gait.y;
#endif
      if (gait.w > 1e-4) { float r = 1.0 / gait.w, a = clamp(F.x * gait.w, -2.6, 2.6); up = vec3(sin(a), cos(a), 0.0); F = vec3(up.x * (r + F.y), up.y * (r + F.y) - r, F.z); }
      F = mix(F, q.xyz, gait.z); up = normalize(mix(up, vec3(0.0, 1.0, 0.0), gait.z));
      F += feel.z * vec3(0.0, 0.05, 0.12) * sin(t * 17.0 + seed * 60.0 + float(i) * 1.7);     // legs tremble under strain
    } else {
      up = vec3(0.0, cos(uNeck.w), -sin(uNeck.w)); B = h.xyz;
      float w = t * (3.0 + 1.6 * fract(seed * 7.13)) + seed * 40.0 + side * 1.35, f = t * (24.0 + 9.0 * fract(seed * 3.7)) + side * 1.6;
      F += vec3(side * 0.55 * sin(w), 0.42 * sin(w * 1.37 + 1.0) + 0.22 * sin(w * 2.9), 0.50 * sin(w * 0.83 + 2.0)) * (1.0 - 0.7 * feel.x) * abs(s.x) * 0.65;
      F += feel.x * (vec3(-side * 0.62 * abs(s.x), 0.10 * s.z, 0.06 * s.z) + vec3(side * 0.16, 0.20, 0.10) * sin(f) * abs(s.x)) + vec3(0.0, 0.0, feel.y);
      F = mix(F, q.xyz, gait.z);
    }
    vec3 o = B - F; o -= up * dot(o, up) - vec3(1e-4, 0.0, 0.0); float near = length(o); o /= near;
    float flatly = min(cos(l.w) * l.z, 0.46 * near);                                          // the closer the foot, the steeper it stands
    if (uPole[i].w > 0.0) { o = normalize(mix(vec3(-side * sin(uPole[i].w), 0.0, -cos(uPole[i].w)), o, gait.z)); flatly = mix(cos(l.w) * l.z, flatly, gait.z); }   // (feet that lie flat)
    vec3 A = F + flatly * o + sqrt(l.z * l.z - flatly * flatly) * up, d = A - B; float D = length(d); vec3 e = d / max(D, 1e-4);
    float R = clamp(D, abs(l.x - l.y) + 1e-3, (l.x + l.y) * 0.999); A = B + e * R;            // (out of reach: the foot comes along)
    float x = (l.x * l.x - l.y * l.y + R * R) / (2.0 * R), y = sqrt(max(l.x * l.x - x * x, 0.0));
    vec3 v = normalize(pole - e * dot(pole, e) + vec3(0.0, 1e-5, 0.0)), K = B + e * x + v * y, S = normalize(cross(e, v));
    if (D > R) F += A - (B + d);
    vec3 a = k.z < 0.5 ? B : K, b = k.z < 0.5 ? K : A, T = normalize(b - a), W; float s1 = k.w / 255.0;
    if (k.z > 1.5 || (i >= LEGS && k.z > 0.5)) {                                                  // feet and whips of the feelers bend
      bool whip = i >= LEGS; float q1 = whip ? (k.z - 1.0 + s1) * 0.5 : s1; vec3 a0 = whip ? K : A, c1 = whip ? A * 1.5 - 0.25 * (K + F) : mix(F + o * l.z * 0.42 + up * l.z * 0.05, A, 0.25);
      T = normalize(mix(c1 - a0, F - c1, q1)); a = mix(mix(a0, c1, q1), mix(c1, F, q1), q1) - T * s1 * (k.z > 1.5 ? l.z : l.y);
    }
    S = normalize(S - T * dot(S, T)); W = cross(T, S);
    p = a + S * p.x + W * p.y + T * p.z; n = S * n.x + W * n.y + T * n.z;
    if (i >= LEGS) { mat3 G = H * turnX(uNeck.w); p = uNeck.xyz + lift + G * p; n = G * n; }
    return;
  }
#ifdef WINGS
  if (k.x > 4.5 && k.x < 5.5) {
    int i = int(k.y + 0.5), j = i / 2; float side = i % 2 == 0 ? 1.0 : -1.0; vec4 r = uRest[j], b = uBeat[j];
    float w = 6.28318 * (wing.x + b.z), up = mix(mix(r.x, r.w, wing.z), b.y + b.x * sin(w) * (1.0 - 0.94 * wing.w), wing.y), back = r.y * (1.0 - wing.y), tw = mix(r.z, b.w * cos(w) * (1.0 - wing.w), wing.y);
    float far = abs(p.x); tw += wing.y * 0.10 * far / 30.0 * cos(w);                          // the tips lag behind
    mat3 M = turnZ(side * up) * turnY(side * back) * turnX(tw); vec3 c = uHinge[j].xyz * vec3(side, 1.0, 1.0);
    p = c + lift + M * p; n = M * n; return;
  }
#endif
  if (k.x > 1.5 && k.x < 2.5) {                                                               // abdomen: turns at the waist, long ones bend along their length
    vec3 c = uWaist.xyz; float z = max(c.z - p.z, 0.0), a = look.z + uWaist.w * sin(t * 1.3 + seed * 30.0) * z * 0.01 + gait.y * 0.02 * sin(6.28318 * gait.x);
    mat3 M = turnX(a) * turnY(gait.y * 0.035 * sin(6.28318 * gait.x)); p = c + lift + M * (p - c); n = M * n; return;
  }
  if (k.x > 0.5) {                                                                            // head, jaws, eyes
    if (k.x > 3.5 && k.x < 4.5) {
      float side = k.y < 0.5 ? 1.0 : -1.0; mat3 P = turnX(uNeck.w); vec3 c = uNeck.xyz + P * (uJaw.xyz * vec3(side, 1.0, 1.0));
      mat3 J = P * turnY(side * (look.w * 0.75 - 0.10)) * transpose(P); p = c + J * (p - c); n = J * n;
    }
    p = uNeck.xyz + lift + H * (p - uNeck.xyz); n = H * n; return;
  }
  p += lift;
}`,INSECT_SKIN=`
uniform sampler2D tSkinC, tSkinN;
vec3 bent(vec3 N, vec3 P, vec2 uv, vec2 s) {
  vec3 q0 = dFdx(P), q1 = dFdy(P); vec2 a = dFdx(uv), b = dFdy(uv);
  vec3 q1p = cross(q1, N), q0p = cross(N, q0), T = q1p * a.x + q0p * b.x, B = q1p * a.y + q0p * b.y;
  float d = max(dot(T, T), dot(B, B)), k = d == 0.0 ? 0.0 : inversesqrt(d);
  return normalize(T * (s.x * k) + B * (s.y * k) + N * sqrt(max(1.0 - dot(s, s), 0.04)));
}
/* a clear wing: veins and tint of the picture (colour already lit, cover a), over them the sheen of a skin a thousandth of a millimetre thick,
   whose colours come from the interference of light. sky: light from where the wing mirrors to, sun: its colour and strength */
vec4 clearWing(vec3 lit, float a, vec3 N, vec3 V, vec3 L, vec3 sun, vec3 sky, vec2 uv) {
  float nv = abs(dot(N, V)), f = 0.045 + 0.955 * pow(max(1.0 - nv, 0.0), 5.0), d = 1.5 + 1.1 * uv.y + 0.35 * sin(uv.x * 11.0 + uv.y * 5.0);
  vec3 film = 0.70 + 0.30 * cos(6.28318 * d * sqrt(1.0 - (1.0 - nv * nv) / 2.43) * vec3(1.0, 1.19, 1.42));
  float q = pow(abs(dot(N, normalize(V + L + 1e-5))), 400.0); vec3 s = film * (sky * min(f, 0.45) * 0.42 + sun * q * 0.06) * (1.0 - 0.85 * a);
  float g = clamp(max(s.r, max(s.g, s.b)), 0.0, 1.0), A = a + (1.0 - a) * 0.8 * g;
  return vec4((lit * a + s) / max(A, 1e-3), A);
}`;export{InsectKit,INSECT_POSE,INSECT_SKIN};
