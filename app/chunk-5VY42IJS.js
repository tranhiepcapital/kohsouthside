import"./quick.js";
import*as THREE from"three";var N=256;function picture(){let h=new Uint8Array(N*N),d=new Uint8Array(N*N*4),s=625341585;for(let i=0;i<h.length;i++)s^=s<<13,s^=s>>>17,s^=s<<5,h[i]=s>>>11&255;for(let y=0,o=0;y<N;y++)for(let x=0;x<N;x++,o+=4){let x1=(x+1)%N,y1=(y+1)%N*N,y0=y*N;d[o]=h[y0+x],d[o+1]=h[y0+x1],d[o+2]=h[y1+x],d[o+3]=h[y1+x1]}let t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat,THREE.UnsignedByteType);return t.minFilter=t.magFilter=THREE.NearestFilter,t.generateMipmaps=!1,t.needsUpdate=!0,t.name="noise",t}var NOISE4={value:picture()},NOISE_GLSL=`
#ifndef CL_NOISE
#define CL_NOISE
uniform highp sampler2D uNoise4;
float pnoise(highp vec2 p) {
  highp vec2 i = floor(p); vec2 f = p - i; f *= f * (3.0 - 2.0 * f);
  vec4 c = texelFetch(uNoise4, ivec2(i) & 255, 0); c.xy = mix(c.xz, c.yw, f.x);
  return mix(c.x, c.y, f.y);
}
float dice(highp vec2 p) { highp vec4 c = texelFetch(uNoise4, ivec2(floor(p + 0.25)) & 255, 0); return (c.x * 255.0 + c.w) * 0.00390625; }
#endif
`;import*as THREE2 from"three";var GLOBALS={uViewPos:{value:new THREE2.Vector3},uCloud:{value:new THREE2.Vector4(.36,1500,.55,0)},uSunDir:{value:new THREE2.Vector3(-.5255,.6691,.5255).normalize()},uCloudTime:{value:0},uMulti:{value:0},uHorizon:{value:new THREE2.Color(.57,.75,.95)},uZenith:{value:new THREE2.Color(.04,.15,.5)},uWeather:{value:new THREE2.Vector4(0,0,0,0)},uNight:{value:new THREE2.Vector4(0,1,0,0)},uOpen:{value:1},uSkyA:{value:null},uSkyB:{value:null},uPano:{value:new THREE2.Vector4(0,0,1,1)},uPanoA:{value:new THREE2.Vector3},uPanoB:{value:new THREE2.Vector3},uRefl:{value:new THREE2.Vector4(0,0,4e3,0)},uReflMap:{value:null},uNoise4:NOISE4,uReflMatrix:{value:new THREE2.Matrix4},uRainMap:{value:(()=>{let t=new THREE2.DataTexture(new Uint8Array([255,255,255,255]),1,1);return t.needsUpdate=!0,t})()},uRainBox:{value:new THREE2.Vector4(0,0,1/48,0)},uRainY:{value:new THREE2.Vector4(0,1,0,0)},uLensA:{value:new THREE2.Vector4(0,0,0,0)},uLensB:{value:new THREE2.Vector4(0,0,0,0)},uPool:{value:new THREE2.Vector4(0,0,0,0)},uPoolMap:{value:null}},dayK=()=>Math.max(GLOBALS.uNight.value.y**3,.03),LENS={rest:0},LENS_GLSL=`
uniform vec4 uLensA, uLensB;
float lensGap(vec3 p, float low) {
  float k = smoothstep(uLensA.w * 0.55, uLensA.w, length(p)), far = -0.5 * (uLensA.z + uLensB.z);
  if (low > -0.5 && uLensB.w > 0.5 && far > 0.4 && p.z < -0.05 && uLensA.z < -0.05 && uLensB.z < -0.05) {
    vec2 b = uLensB.xy * (far / -uLensB.z), a = mix(uLensA.xy * (far / -uLensA.z), b, low), ab = b - a, q = p.xy * (far / -p.z) - a;
    float d = length(q - ab * clamp(dot(q, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0));
    k *= max(smoothstep(0.32, 0.56, d), smoothstep(far - 0.65, far - 0.25, -p.z));
  }
  return k;
}`,lensUniforms={uLensA:GLOBALS.uLensA,uLensB:GLOBALS.uLensB},RAIN_GLSL=`
uniform highp sampler2D uRainMap; uniform highp vec4 uRainBox, uRainY;
// height of what the rain meets first above the world's (x, z); -1e5: not known
float rainTop(highp vec2 p) {
  highp vec2 q = (p - uRainBox.xy) * uRainBox.z; if (uRainBox.w < 0.5 || max(abs(q.x), abs(q.y)) > 0.495) return -1e5;
  highp float d = textureLod(uRainMap, vec2(q.x, -q.y) + 0.5, 0.0).r;
  return d > 0.9999 ? -1e5 : uRainY.x - d * uRainY.y;
}
// 1 where the rain gets to, 0 under a roof (soft over a hand's breadth)
float rainOpen(highp vec3 p) {
  highp vec2 q = (p.xz - uRainY.zw * 2.4 - uRainBox.xy) * uRainBox.z; float edge = max(abs(q.x), abs(q.y));
  if (uRainBox.w < 0.5 || edge > 0.49) return 1.0;
  highp ivec2 n = textureSize(uRainMap, 0); highp vec2 g = (vec2(q.x, -q.y) + 0.5) * vec2(n) - 0.5, i = floor(g); vec2 f = g - i; float o = 0.0;
  for (int k = 0; k < 4; k++) {
    ivec2 c = ivec2(k & 1, k >> 1); highp float y = uRainY.x - texelFetch(uRainMap, clamp(ivec2(i) + c, ivec2(0), n - 1), 0).r * uRainY.y;
    o += y > p.y + 0.5 ? 0.0 : (c.x == 0 ? 1.0 - f.x : f.x) * (c.y == 0 ? 1.0 - f.y : f.y);
  }
  return mix(o, 1.0, smoothstep(0.42, 0.49, edge));
}
`;function cornerDepth(sh,shown=""){sh.vertexShader=sh.vertexShader.replace("#include <logdepthbuf_pars_vertex>","uniform float logDepthBufFC;").replace("#include <logdepthbuf_vertex>",`
    #if defined(USE_LOGDEPTHBUF) && !defined(USE_REVERSEDEPTHBUF)
      if (isPerspectiveMatrix(projectionMatrix)) gl_Position.z = (log2(max(1e-6, gl_Position.w + 1.0)) * logDepthBufFC - 1.0) * gl_Position.w;
    #endif
    ${shown?`if (!${shown}) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`:""}`),sh.fragmentShader=sh.fragmentShader.replace("#include <logdepthbuf_pars_fragment>","").replace("#include <logdepthbuf_fragment>","")}export{NOISE4,NOISE_GLSL,GLOBALS,dayK,LENS,LENS_GLSL,lensUniforms,RAIN_GLSL,cornerDepth};
