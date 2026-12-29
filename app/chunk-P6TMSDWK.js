import"./quick.js";
import{RINGS_GLSL,WIND}from"./chunk-BWZVZWCJ.js";import{patient}from"./chunk-TZ6EWNKH.js";import*as THREE from"three";var TILE_S=4.4,TILE_L=47,blank=()=>{let t=new THREE.DataArrayTexture(new Uint8Array(8),1,1,2);return t.needsUpdate=!0,t},WAVES={uWaves:{value:blank()},uWaveK:{value:new THREE.Vector4(1,1,1,0)},uWaveF:{value:new THREE.Vector3(.004,.011,.45)}},WATER={renderer:null,tier:"high"},f=v=>v.toFixed(6),WAVE_GLSL=`
uniform highp sampler2DArray uWaves; uniform vec4 uWaveK; uniform vec3 uWaveF;
// slope of the water (dh/d east, dh/d north) at p (m, moved with the current), gx, gy: how p changes from pixel to pixel; ks, kl:
// amount of ripples and of waves; rest: mean square of the slopes too small to be seen from here; gleam: light gathered under crests
vec2 waveSlope(highp vec2 p, vec2 gx, vec2 gy, float ks, float kl, out float rest, out float gleam) {
  const mat2 A = mat2(0.7986, 0.6018, -0.6018, 0.7986), B = mat2(0.8829, -0.4695, 0.4695, 0.8829);
  const float s1 = ${f(1/TILE_S)}, s2 = ${f(1/(TILE_S*2.37))}, l1 = ${f(1/TILE_L)}, l2 = ${f(1/(TILE_L*1.83))};
  // Use the long side of a grazing pixel. When crests no longer fit, even their squared slopes must settle to the tile mean.
  vec4 keep = 1.0 - smoothstep(vec4(0.10, 0.24, 1.0, 1.8), vec4(0.35, 0.83, 3.5, 6.4), vec4(sqrt(max(dot(gx, gx), dot(gy, gy)))));
  const vec4 ripple = vec4(0.0, 0.0, 0.0, 0.014), wave = vec4(0.0, 0.0, 0.0, 0.0016);
  vec4 a = ripple, b = ripple, c = wave, d = wave;
  if (keep.y > 0.0) {
    a = mix(ripple, textureGrad(uWaves, vec3(p * s1, 0.0), gx * s1, gy * s1), keep.x);
    b = mix(ripple, textureGrad(uWaves, vec3(A * p * s2 + 0.31, 0.0), A * gx * s2, A * gy * s2), keep.y);
  }
  if (keep.w > 0.0) {
    c = mix(wave, textureGrad(uWaves, vec3(p * l1, 1.0), gx * l1, gy * l1), keep.z);
    d = mix(wave, textureGrad(uWaves, vec3(B * p * l2 + 0.57, 1.0), B * gx * l2, B * gy * l2), keep.w);
  }
  ks *= uWaveK.x; kl *= uWaveK.y;
  rest = ks * ks * (0.0012 + max(a.w - dot(a.xy, a.xy), 0.0) + 0.42 * max(b.w - dot(b.xy, b.xy), 0.0)) + kl * kl * (max(c.w - dot(c.xy, c.xy), 0.0) + 0.6 * max(d.w - dot(d.xy, d.xy), 0.0));
  gleam = ks * (a.z + 0.65 * b.z);
  vec2 s = ks * (a.xy + 0.65 * (b.xy * A)) + kl * (c.xy + 0.775 * (d.xy * B));
  float fine = 1.0 - smoothstep(uWaveF.x, uWaveF.y, length(gx) + length(gy));              // at the viewer's feet: the smallest, of a finger's breadth, that break the sun into sparks
  if (fine > 0.01) { const float s3 = ${f(1/(TILE_S/3.7))}; vec4 e = textureGrad(uWaves, vec3(B * p * s3 + 0.73, 0.0), B * gx * s3, B * gy * s3); s += ks * uWaveF.z * fine * (e.xy * B); rest += ks * ks * fine * (0.2 * max(e.w - dot(e.xy, e.xy), 0.0) - 0.0008); }
  return s;
}
${RINGS_GLSL}
// rain on the water at W: rings of the drops close by, further off a dull face
vec2 rainSlope(vec3 W, float dist, float t, inout float rest) {
  if (uWeather.y < 0.01) return vec2(0.0);
  float near = 1.0 - smoothstep(10.0, 38.0, dist); rest += 0.010 * uWeather.y * (1.0 - 0.8 * near);
  if (near < 0.01) return vec2(0.0);
  vec2 r = rainRings(W.xz * 0.95, t) * (0.70 * uWeather.y * near); return vec2(-r.x, r.y);
}
`,FRESNEL_GLSL=`
// share of light a rough water surface mirrors (Bruneton 2010); nv: cosine between view and mean normal, sig: root mean square slope
float waveFresnel(float nv, float sig) { return 0.02 + 0.98 * pow(max(1.0 - nv, 0.0), 5.0 * exp(-2.69 * sig)) / (1.0 + 22.7 * pow(sig, 1.5)); }
`,SHINE_GLSL=`${FRESNEL_GLSL}// how far the mirrored scene (render/reflection.js) is that of the water at W: not beyond its reach, not at another height, not when it is a street's
float mirrorShare(vec3 W, float dist, float d0, float d1) { return uRefl.x * (1.0 - uRefl.w) * (1.0 - smoothstep(uRefl.z * 0.6, uRefl.z, dist)) * (1.0 - smoothstep(d0, d1, abs(W.y - uRefl.y))); }
// The mirrored scene. n: normal, sig: slope of the ripples too small to be seen, far: how far away the mirrored things stand. The ripples in one pixel
// throw the ray up and down much more than to the sides: one look-up with a footprint as long and narrow (the graphics card takes
// up to 16 samples along it), and a longer one for the few steep ones. Out of the layer without what stands nearer to the viewer than
// this water (reflection.js). rgb: picture times share, a: share
vec4 waterMirror(vec3 W, vec3 wV, vec3 n, vec3 along, float sig, float far) {
  vec3 side = vec3(along.z, 0.0, -along.x), r = reflect(-wV, n), ra = reflect(-wV, normalize(n + along * sig)), rs = reflect(-wV, normalize(n + side * sig));
  r.y = abs(r.y); ra.y = max(ra.y, r.y); rs.y = abs(rs.y);
  vec4 w0 = uReflMatrix * vec4(W.x, uRefl.y, W.z, 1.0), c = w0 + uReflMatrix * vec4(r * far, 0.0), ca = w0 + uReflMatrix * vec4(ra * far, 0.0), cs = w0 + uReflMatrix * vec4(rs * far, 0.0);
  vec2 uv = c.xy / max(c.w, 1e-3), gy = (ca.xy / max(ca.w, 1e-3) - uv) * 2.2, gx = (cs.xy / max(cs.w, 1e-3) - uv) * 1.4;
  vec2 in01 = smoothstep(vec2(-0.35), vec2(-0.12), uv) * smoothstep(vec2(-0.35), vec2(-0.12), 1.0 - uv); uv = 1.0 - abs(1.0 - abs(uv));      // (what stands beside the picture is probably like what stands at its edge; the sky there would be a bright strip under a dark wall)
  float lay = clamp(floor(0.9102 * log(max(distance(W.xz, cameraPosition.xz), 1.0) * 0.2) + 1.0 - clamp(abs(n.x + n.z) * 2.0, 0.0, 0.3)), 0.0, 5.0);
  vec4 m = 0.6 * textureGrad(uReflMap, vec3(clamp(uv, 0.001, 0.999), lay), gx, gy) + 0.4 * textureGrad(uReflMap, vec3(clamp(uv + 0.25 * gy, 0.001, 0.999), lay), gx * 1.5, gy * 2.0);
  return m * (c.w > 0.0 ? in01.x * in01.y : 0.0);
}
// n: normal of the water (turned towards the viewer where it can't be seen), rest: from waveSlope, mk: from mirrorShare, far: m from here to what is mirrored (a
// post's foot stands still in its picture, a tree far behind it is all in streaks), land: colour and share of what the mirrored scene leaves out, sun: its light here; share: what is mirrored, the rest (1 - share) goes down into the water
vec3 waterShine(vec3 W, vec3 wV, inout vec3 n, float rest, float mk, float far, vec4 land, vec3 sun, out float share) {
  float back = dot(n, wV); if (back < 0.02) n = normalize(n + wV * (0.02 - back));
  float nv = max(dot(n, wV), 0.02), sig = sqrt(0.5 * rest), cover; share = waveFresnel(nv, sig);
  // (at a low angle those of the small ripples that lean towards the viewer show most)
  vec3 along = normalize(vec3(wV.x, 0.0, wV.z) + 1e-5), m = normalize(n + along * (0.8 * sig * exp(-1.3 * nv / max(sig, 1e-3))));
  vec3 R = reflect(-wV, m); R.y = abs(R.y) + 0.01; R = normalize(R);
  vec3 sky = skyRadiance(R, W, 1.0, cover);
  sky = mix(sky, mix(uHorizon, uZenith, 1.0 - exp(-4.4 * (R.y + 2.0 * sig))) * 0.95, min(sig * 6.0, 0.85));
  sky = mix(sky, land.rgb, land.a);
  if (mk > 0.0) { vec4 q = waterMirror(W, wV, m, along, sig, far); sky = sky * (1.0 - q.a * mk) + q.rgb * mk; }
  vec3 H = normalize(wV + uSunDir); float c = max(dot(n, H), 1e-3), c2 = c * c, s2 = 0.0022 + rest;            // wider sun path over many small waves
  float D = exp((c2 - 1.0) / (c2 * s2)) / (PI * s2 * c2 * c2), Fh = 0.02 + 0.98 * pow(1.0 - clamp(dot(wV, H), 0.0, 1.0), 5.0);
  return sky * share + sun * min(D * Fh / (4.0 * max(nv, 0.08)), 24.0) * (1.0 - 0.95 * uWeather.x);               // (no glitter under rain clouds)
}
`;function waveSet(tile,from,to,n,mss,dir,seed,fall){let s=seed,R=()=>(s=s*16807%2147483647,s/2147483647),W=[],seen=new Set;for(let guard=0;W.length<n&&guard<6e3;guard++){let l=from*Math.pow(to/from,(W.length+R())/n),g=R()+R()+R()-1.5,a=dir+g*(.6+.8*W.length/n),i=Math.round(l*Math.cos(a)),j=Math.round(l*Math.sin(a)),q=Math.hypot(i,j),key=i+","+j;if(q<from*.8||seen.has(key)||seen.has(-i+","+-j))continue;seen.add(key);let k=q*2*Math.PI/tile;W.push({i,j,k,w:Math.sqrt(9.81*k+74e-6*k*k*k),p:R()*6.283,s:(.7+.6*R())*Math.pow(q/from,-fall)})}let sum=W.reduce((t,w)=>t+w.s*w.s/2,0),f2=Math.sqrt(mss/sum);for(let w of W)w.s*=f2,w.g=.1*w.k*Math.exp(-.1*w.k)*w.s;return W}var Waves=class{constructor(renderer,tier="high"){this.renderer=WATER.renderer=renderer,WATER.tier=tier,this.every=tier==="low"?2:1,this.frame=0;let px={high:512,mid:256,low:128}[tier]||256,n=this.n={high:96,mid:64,low:30}[tier]||64,dir=Math.atan2(-WIND.uniform.value.y,WIND.uniform.value.x),t=this.target=new THREE.WebGLArrayRenderTarget(px,px,2,{depthBuffer:!1});Object.assign(t.texture,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,generateMipmaps:!0,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:tier==="low"?2:8}),tier!=="high"&&WAVES.uWaveF.value.set(...tier==="low"?[.012,.036,.8]:[.006,.016,.55]),this.sets=[waveSet(TILE_S,3.4,px/4.6,n,.015,dir,7,.1),waveSet(TILE_L,6,Math.min(px/5,47),n,.0016,dir,99,.05)],this.material=new THREE.ShaderMaterial({uniforms:{uW:{value:Array.from({length:n},()=>new THREE.Vector4)},uG:{value:new Float32Array(n)},uPull:{value:1},uN:{value:n}},depthTest:!1,depthWrite:!1,vertexShader:"varying vec2 vP; void main() { vP = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",fragmentShader:`varying vec2 vP; uniform vec4 uW[${n}]; uniform float uG[${n}], uPull; uniform int uN;      // (a number the compiler can't know: else it writes the loops out)
        void main() {
          // the water at this point has come from a little beside it: crests narrow and steep, troughs wide
          vec2 d = vec2(0.0), s = vec2(0.0); float g = 0.0, j = 1.0;
          for (int i = 0; i < uN; i++) { vec4 w = uW[i]; d += w.xy * (w.z * sin(6.2831853 * dot(w.xy, vP) - w.w) / (6.2831853 * dot(w.xy, w.xy) + 1e-6)); }
          vec2 p = vP - uPull * d;
          for (int i = 0; i < uN; i++) { vec4 w = uW[i]; float a = 6.2831853 * dot(w.xy, p) - w.w, c = cos(a); s += normalize(w.xy + 1e-6) * (w.z * sin(a)); g -= uG[i] * c; j += 0.5 * uPull * w.z * c; }
          s /= max(j, 0.45);
          gl_FragColor = vec4(s, g, dot(s, s));
        }`}),this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.material),this.quad.frustumCulled=!1,this.cam=new THREE.Camera,WAVES.uWaves.value=t.texture}update(t){if(this.frame++%this.every)return;let v=WIND.uniform.value,g=Math.min(2.2,Math.max(.25,(v.z??.45)/.45)),l=Math.hypot(v.x,v.y)||1;WAVES.uWaveK.value.set(.35+.65*g,.4+.6*g,v.x/l,-v.y/l);let r=this.renderer,was=r.getRenderTarget(),auto=r.autoClear,U=this.material.uniforms,W4=U.uW.value,G=U.uG.value;r.autoClear=!1,this.sets.forEach((W,layer)=>{U.uN.value=W.length,U.uPull.value=layer?1:1.7,W.forEach((w,i)=>{W4[i].set(w.i,w.j,w.s,(w.w*t+w.p)%6.283185307),G[i]=w.g}),this.target.texture.generateMipmaps=layer===1,r.setRenderTarget(this.target,layer),patient(()=>r.render(this.quad,this.cam))}),r.setRenderTarget(was),r.autoClear=auto}};export{WAVES,WATER,WAVE_GLSL,FRESNEL_GLSL,SHINE_GLSL,Waves};
