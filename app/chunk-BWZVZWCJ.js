import"./quick.js";
import{GLOBALS,NOISE_GLSL,RAIN_GLSL}from"./chunk-5VY42IJS.js";import*as THREE2 from"three";import*as THREE from"three";var SEAS=[[35,-16,18,.46],[44,-30,6,.42],[28,18,11.5,.46],[9,30,13,.52],[1,24,8,.48],[17,59,8.6,.55,1.35],[-3,50,11,.44],[-13,53,7,.38],[-15,35,5.6,.42],[-5,27,5,.36],[13,4,4.5,.4],[11,-9,5,.42],[2,0,4,.34],[-20,-15,11,.42],[-10,-23,7,.42],[-24,-39,6.8,.52],[20,-56,15,.5],[6,-48,14,.48],[38,-52,11,.44],[-6,-44,10,.42],[7,-31,10,.4],[55,-36,6,.36],[57,-22,5,.38],[58,-8,5,.38],[57,6,5,.38],[55,20,5,.34],[52,32,5,.28],[38,30,6.5,.24],[30,-2,5,.3],[-5,-68,3,.6],[51.6,-9.4,1.9,.5],[57,80,4,.3],[13,84,6,.3],[-2,86,6,.3],[-49,84,6,.24],[-38,-88,5,.2],[-43,-11,3.4,-.24],[-43,-11,10,-.08],[9.6,-20,2.6,-.34],[9.6,-20,7.5,-.16],[8,-38,1.7,-.32],[8,-38,5,-.12],[23.7,-47.5,1.8,-.46],[23.7,-47.5,4,-.1],[16,47,1.7,-.22],[-32,54,2.2,-.16],[-9,61,2.2,-.12],[-24,-64,2,-.18]],RAYS=[[-43,-11,14,2.4],[-43,-11,62,1.7],[-43,-11,118,1.5],[-43,-11,196,1.6],[-43,-11,262,1.5],[-43,-11,318,1.8]],RAD=Math.PI/180,at=(la,lo)=>[Math.cos(la*RAD)*Math.sin(lo*RAD),Math.sin(la*RAD),Math.cos(la*RAD)*Math.cos(lo*RAD)],soft=(a,b,x)=>{let t=Math.min(Math.max((x-a)/(b-a),0),1);return t*t*(3-2*t)},face=null;function moonFace(S=128){if(face)return face;let px=new Uint8Array(S*S),seas=SEAS.map(([la,lo,r,k,wide=1])=>({c:at(la,lo),e:at(0,lo+90),r:r*RAD,k,wide})),rays=RAYS.map(([la,lo,way,w])=>{let c=at(la,lo),e=at(0,lo+90),n=[c[1]*e[2]-c[2]*e[1],c[2]*e[0]-c[0]*e[2],c[0]*e[1]-c[1]*e[0]],s=Math.sin(way*RAD),k=Math.cos(way*RAD),t=[0,1,2].map(i=>n[i]*k+e[i]*s);return{c,t,w:w*RAD,x:[c[1]*t[2]-c[2]*t[1],c[2]*t[0]-c[0]*t[2],c[0]*t[1]-c[1]*t[0]]}}),wave=(p,a,b,c)=>Math.sin(p[0]*a+1.7)*Math.sin(p[1]*b+.4)+Math.sin(p[1]*a*1.7+p[2]*c)*.6+Math.sin((p[0]-p[1])*b*2.3+2)*.35;for(let j=0;j<S;j++)for(let i=0;i<S;i++){let x=(i+.5)/S*2-1,y=(j+.5)/S*2-1,r=Math.hypot(x,y);r>.998&&(x*=.998/r,y*=.998/r);let p=[x,y,Math.sqrt(Math.max(1-x*x-y*y,0))],rough=wave(p,13,11,9)*.1+wave(p,29,31,23)*.05,dark=0,light=0;for(let s of seas){let c=p[0]*s.c[0]+p[1]*s.c[1]+p[2]*s.c[2];if(c<.6)continue;let e=(p[0]-s.c[0])*s.e[0]+(p[2]-s.c[2])*s.e[2],d=Math.sqrt(Math.max(2*(1-c)-e*e*(1-1/(s.wide*s.wide)),0))/s.r;if(s.k>0){let v=s.k*(1-soft(.55,1.28,d+rough*1.5));dark+=v-dark*v/.58}else light=Math.max(light,-s.k*(1-soft(.2,1.1,d)))}for(let q of rays){let u=p[0]*q.t[0]+p[1]*q.t[1]+p[2]*q.t[2],v=Math.abs(p[0]*q.x[0]+p[1]*q.x[1]+p[2]*q.x[2]);u>0&&(light=Math.max(light,.11*(1-soft(.3,1.1,v/q.w))*(1-soft(.25,.95,u))))}px[j*S+i]=Math.round(255*Math.min(1,Math.max(0,.86+wave(p,41,37,33)*.022-dark+light)))}return face=new THREE.DataTexture(px,S,S,THREE.RedFormat),face.minFilter=THREE.LinearMipmapLinearFilter,face.magFilter=THREE.LinearFilter,face.generateMipmaps=!0,face.needsUpdate=!0,face}var POLE=new THREE.Vector3(0,Math.sin(10.4*RAD),-Math.cos(10.4*RAD));var CLOUD_BASE=1050,CLOUD_THICK=1900,PANO_K=1.7,CLOUD_GLSL=`${NOISE_GLSL}
uniform vec4 uCloud;     // coverage 0..1, layer height (scene m), shadow strength, -
uniform vec3 uSunDir;    // towards the sun
uniform float uCloudTime;
uniform vec4 uWeather;   // overcast darkness, rain, lightning flash, wetness (render/weather.js)
uniform vec4 uNight;     // what shines by itself 0..1, glow of the sun (1 by day), the moon, the last light in the west (globals.js); by night uSunDir points to the moon
float dayK() { return max(uNight.y * uNight.y * uNight.y, 0.03); }      // how much is left of numbers written down for the day: 1 by day
float cNoise(vec2 p) { return pnoise(p); }
// where clouds gather, at world (x, z)
float cloudRaw(vec2 p) {
  vec2 q = p / 5200.0 + uCloudTime * vec2(0.0011, 0.0004);        // ~7 m/s wind from the WSW
  float f = 0.0, a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) { f += a * cNoise(q); q = rot * q * 2.07 + 11.3; a *= 0.5; }
  return f;
}
// cumulus density 0..1 at world (x, z)
float cloudField(vec2 p) {
  // fbm sits around 0.48 +- 0.12: thresholds chosen so the coverage is roughly the cloudy fraction of the sky
  float t0 = 0.62 - uCloud.x * 0.3;
  return smoothstep(t0, t0 + 0.13, cloudRaw(p));
}
// sunlight factor at a world position: 1 in the sun, lower under a cloud
float cloudShadow(vec3 wp) {
  vec2 pc = wp.xz + uSunDir.xz / max(uSunDir.y, 0.25) * (uCloud.y - wp.y);
  return 1.0 - uCloud.z * cloudField(pc);
}
`;function cloudUniforms(){return{uCloud:GLOBALS.uCloud,uSunDir:GLOBALS.uSunDir,uCloudTime:GLOBALS.uCloudTime,uWeather:GLOBALS.uWeather,uNight:GLOBALS.uNight,uNoise4:GLOBALS.uNoise4}}var panoUniforms=()=>({uSkyA:GLOBALS.uSkyA,uSkyB:GLOBALS.uSkyB,uPano:GLOBALS.uPano,uPanoA:GLOBALS.uPanoA,uPanoB:GLOBALS.uPanoB});function skyUniforms(){return{...cloudUniforms(),...panoUniforms(),uHorizon:GLOBALS.uHorizon,uZenith:GLOBALS.uZenith,uRefl:GLOBALS.uRefl,uReflMap:GLOBALS.uReflMap,uReflMatrix:GLOBALS.uReflMatrix}}var RINGS_GLSL=`
#ifndef CL_RINGS
#define CL_RINGS
vec2 rainRings(highp vec2 p, float t) {
  vec2 s = vec2(0.0);
  for (int k = 0; k < 2; k++) {
    highp vec2 q = p * (k == 0 ? 3.1 : 4.7) + float(k) * 19.7, c = floor(q); vec2 f = q - c;
    float h = dice(c), T = t * (1.3 + 0.8 * h) + h * 9.0, n = floor(T), a = T - n;
    vec2 d = f - (0.3 + 0.4 * vec2(dice(c + vec2(n * 7.0, n * 3.0)), dice(c.yx + vec2(n * 5.0, n + 31.0)))); float r = length(d), w = (r - 0.32 * a) * 24.0;
    s += d / max(r, 1e-3) * sin(w * 2.2) * exp(-w * w) * (1.0 - a);
  }
  return s;
}
#endif
`,WET_GLSL=`
uniform vec4 uRefl; uniform highp sampler2DArray uReflMap; uniform mat4 uReflMatrix;
${RINGS_GLSL}`,WET_SHINE=`
#ifdef RE_IndirectSpecular
{
  float mk = min(1.0, 1.6 * rainWet) * uRefl.x * uRefl.w * (1.0 - smoothstep(0.35, 1.1, abs(cloudWP.y - uRefl.y)));
  if (mk > 0.01) {
    vec3 wV = normalize(cameraPosition - cloudWP), wN = normalize(mix(vec3(0.0, 1.0, 0.0), geometryNormal * mat3(viewMatrix), mix(0.45, 1.0, rainPud))), along = normalize(vec3(wV.x, 0.0, wV.z) + 1e-5);
    float dist = distance(cameraPosition, cloudWP), far = 4.0 + 0.25 * dist, sig = mix(0.075, 0.010, rainPud), j = dice(floor(gl_FragCoord.xy)) - 0.5;
    vec4 w0 = uReflMatrix * vec4(cloudWP.x, uRefl.y, cloudWP.z, 1.0), mir = vec4(0.0);
    for (int i = -2; i <= 2; i++) {
      vec3 q = reflect(-wV, normalize(wN + along * ((float(i) + j) * sig))); q.y = abs(q.y);
      vec4 rc = w0 + uReflMatrix * vec4(q * far, 0.0); vec2 ruv = rc.xy / max(rc.w, 1e-3), in01 = smoothstep(vec2(0.0), vec2(0.03), ruv) * smoothstep(vec2(0.0), vec2(0.03), 1.0 - ruv);
      vec4 tap = textureLod(uReflMap, vec3(clamp(ruv, vec2(0.001), vec2(0.999)), 0.0), 0.0); tap.a = min(tap.a, 1.0);
      mir += tap * (i == 0 ? 0.28 : abs(i) == 1 ? 0.22 : 0.14) * (rc.w > 0.0 ? in01.x * in01.y : 0.0);
    }
    radiance = mix(radiance, mir.rgb / max(mir.a, 1e-3), mir.a * mk);
  }
}
#endif
`,POOL_HEAD=`
#if defined(TONE_MAPPING) && defined(STANDARD)
uniform highp vec4 uPool; uniform highp sampler2D uPoolMap;
#endif
`,POOL_LIGHT=`
      #if defined(TONE_MAPPING) && defined(STANDARD)
      if (uPool.z > 0.0) {
        vec2 pq = (cloudWP.xz - uPool.xy) * uPool.z; vec4 pl = textureLod(uPoolMap, pq / (1.0 + abs(pq)) * 0.5 + 0.5, 0.0); float ps = pl.r + pl.g + pl.b;
        if (ps > 1e-3) {
          float over = pl.a / ps + uPool.w - cloudWP.y, up = dot(normal, viewMatrix[1].xyz);      // how high the lamps hang above this point; a wall gets less than the ground, an underside least
          pl.rgb *= uNight.x * smoothstep(-0.8, 1.6, over) * min(1.0, 90.0 / (over * over + 1.0)) * (0.5 + (up > 0.0 ? 0.5 : 0.3) * up);
          irradiance += 0.5 * PI * pl.rgb; reflectedLight.directDiffuse += 0.5 * pl.rgb * material.diffuseColor;      // (half of it knows the shade in the corners)
        }
      }
      #endif`;function patchCloudShadow(shader,uniforms){let cover=!!shader.defines?.RAIN_COVER,mirror=!!shader.defines?.WET_MIRROR;Object.assign(shader.uniforms,uniforms,{uPool:GLOBALS.uPool,uPoolMap:GLOBALS.uPoolMap},cover?{uRainMap:GLOBALS.uRainMap,uRainBox:GLOBALS.uRainBox,uRainY:GLOBALS.uRainY}:null,mirror?{uRefl:GLOBALS.uRefl,uReflMap:GLOBALS.uReflMap,uReflMatrix:GLOBALS.uReflMatrix}:null);let lights=THREE2.ShaderChunk.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );",`getDirectionalLightInfo( directionalLight, directLight );
     directLight.color *= cloudShade;`);shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
`+CLOUD_GLSL+POOL_HEAD+(cover?RAIN_GLSL:"")+(mirror?WET_GLSL:"")).replace("#include <lights_fragment_maps>","#include <lights_fragment_maps>"+(mirror?WET_SHINE:"")).replace("#include <lights_fragment_begin>",`
      // world position from the view-space position (rigid view matrix)
      vec3 cloudWP = transpose(mat3(viewMatrix)) * (-vViewPosition - viewMatrix[3].xyz);
      float cloudShade = cloudShadow(cloudWP);
      #ifdef STANDARD
      #ifdef WET_MIRROR
        float rainWet = 0.0, rainPud = 0.0;
      #endif
      if (uWeather.w > 0.001) {                  // rain: what soaks turns darker and more colourful, a film of water shines on it, puddles stand on the flat
        vec3 dc = material.diffuseColor; float lead = max(max(dc.r, dc.g), max(dc.b, 1e-3)), leaf = clamp(5.0 * (dc.g - max(dc.r, dc.b)) / lead, 0.0, 1.0);
        vec3 wUp = viewMatrix[1].xyz; float up = dot(normal, wUp), level = smoothstep(0.985, 0.998, dot(nonPerturbedNormal, wUp));
        float wetK = uWeather.w * smoothstep(0.35, 0.60, material.roughness) * mix(0.30, 1.0, smoothstep(-0.1, 0.6, up));      // (water and glass are smooth already)
        #ifdef RAIN_OPEN
          wetK *= RAIN_OPEN;
        #endif
        #ifdef RAIN_COVER
          wetK *= mix(1.0, rainOpen(cloudWP), RAIN_COVER);
        #endif
        float pud = smoothstep(0.55, 0.62, cNoise(cloudWP.xz * 0.33) * 0.7 + cNoise(cloudWP.xz * 1.3) * 0.3) * level * smoothstep(0.35, 0.9, wetK) * (1.0 - leaf);
        material.diffuseColor = dc * mix(vec3(1.0), mix(0.18 + 0.32 * dc / lead, vec3(0.70, 0.72, 0.74), leaf), wetK) * (1.0 - 0.35 * pud);
        material.roughness = mix(material.roughness, mix(mix(0.36, 0.5, leaf), 0.055, pud), 0.9 * wetK);
        normal = normalize(mix(mix(normal, nonPerturbedNormal, 0.45 * wetK * level), wUp, pud));   // the film smooths the grain, standing water is flat
        // (towards the horizon stand houses and trees, not the pale sky that the light's picture has there)
        #ifdef WET_MIRROR
          material.specularF90 = mix(material.specularF90, mix(0.35, 1.0, uRefl.x * uRefl.w), wetK * level);
        #else
          material.specularF90 = mix(material.specularF90, 0.35, wetK * level);
        #endif
        #ifdef WET_MIRROR
          rainWet = wetK * level; rainPud = pud; float ringD = length(vViewPosition);
          if (uWeather.y > 0.01 && rainWet > 0.05 && ringD < 26.0) { vec2 rs = rainRings(cloudWP.xz, uCloudTime) * uWeather.y * mix(0.09, 0.30, pud) * (1.0 - smoothstep(9.0, 26.0, ringD)); normal = normalize(normal + (viewMatrix * vec4(rs.x, 0.0, rs.y, 0.0)).xyz); }
        #endif
      }
      #endif
      ${lights}${POOL_LIGHT}`)}var SKY_GLSL=`
uniform vec3 uHorizon, uZenith;
uniform vec4 uRefl;          // planar reflection: on, water height, range (render/reflection.js)
uniform highp sampler2DArray uReflMap;
uniform mat4 uReflMatrix;
uniform sampler2D uSkyA, uSkyB;
uniform vec4 uPano;
uniform vec3 uPanoA, uPanoB;
// the panorama painted from org, for a viewer at from: both look at the same point of the cloud layer
vec2 panoAt(vec3 d, vec3 from, vec3 org) {
  float H = ${CLOUD_BASE.toFixed(1)} + ${CLOUD_THICK.toFixed(1)} * mix(0.30, 0.03, smoothstep(0.55, 0.95, d.y));      // (from far one sees the heaps, from below the flat foot)
  vec3 q = d * ((H - from.y) / max(d.y, 0.01)) + from - org;
  q.y = H - org.y;
  q = normalize(q);
  return vec2(atan(q.z, q.x) * 0.15915494 + 0.5, pow(max(asin(q.y) * 0.63661977, 0.0), ${(1/PANO_K).toFixed(5)}));
}
// by dusk the last light lies along the horizon where the sun went down: orange, then a pale yellow, and over against it the violet edge of the
// earth's shadow; by night the humid air shines round the moon
vec3 nightGlow(vec3 d) {
  float e = max(d.y, 0.0), b = (e - 0.17) * 9.0; vec3 m = d - uSunDir; float t = dot(m, m), side = 0.5 + 0.5 * dot(normalize(d.xz + 1e-6), normalize(uSunDir.xz + 1e-6)), s2 = side * side;
  vec3 west = (vec3(0.80, 0.27, 0.085) * exp(-e * 13.0) + vec3(0.36, 0.25, 0.13) * exp(-e * 5.5)) * s2 * s2 + vec3(0.050, 0.055, 0.075) * s2 * exp(-e * 2.0);
  vec3 east = vec3(0.075, 0.030, 0.050) * (1.0 - side) * exp(-b * b);
  vec3 moon = vec3(0.80, 0.90, 1.0) * (0.012 * exp(-t * 9.0) + 0.028 * exp(-t * 130.0) + 0.10 * exp(-t * 1900.0));
  return (west + east) * uNight.w * (1.0 - 0.9 * uWeather.x) + moon * uNight.z * (1.0 - 0.96 * uWeather.x);
}
vec3 skyRadiance(vec3 d, vec3 from, float withClouds, out float cover) {
  float e = d.y, mu = dot(d, uSunDir);
  vec3 col = mix(uHorizon, uZenith, 1.0 - exp(-4.4 * max(e, 0.0)));
  col += vec3(1.0, 0.80, 0.52) * (0.12 * pow(max(mu, 0.0), 5.0) + 0.45 * pow(max(mu, 0.0), 60.0)) * (1.0 - 0.9 * uWeather.x) * uNight.y;   // sun glow
  if (uNight.y < 1.0) col += nightGlow(d);
  col = mix(col, uHorizon * 0.9, smoothstep(0.0, -0.15, e));                                         // haze below
  cover = 0.0;
  if (withClouds > 0.5 && e > 0.004 && uPano.y > 0.0 && from.y < 9000.0) {
    vec3 at = vec3(from.x, clamp(from.y, 0.0, 200.0), from.z);
    vec4 c = mix(textureLod(uSkyA, panoAt(d, at, uPanoA), 0.0) * vec4(uPano.zzz, 1.0), textureLod(uSkyB, panoAt(d, at, uPanoB), 0.0) * vec4(uPano.www, 1.0), smoothstep(0.2, 0.8, uPano.x));      // (most of the time only one of the two is seen: no double rims)
    c *= uPano.y * smoothstep(0.004, 0.02, e) * (1.0 - smoothstep(3500.0, 9000.0, from.y));      // (gone in views from very high up)
    cover = c.a;
    col = col * (1.0 - c.a) + c.rgb;
    col += vec3(0.85, 0.88, 1.0) * uWeather.z * (0.25 + 0.9 * cover) * (0.15 + 0.85 * dayK());               // lightning inside the clouds
  }
  return col;
}
`;function skyMaterial(uniforms,{horizon,zenith}){return new THREE2.ShaderMaterial({side:THREE2.BackSide,depthWrite:!1,fog:!1,uniforms:{...uniforms,...panoUniforms(),uHorizon:{value:horizon},uZenith:{value:zenith},uCam:{value:new THREE2.Vector3},uClouds:{value:1},uAsLight:{value:0},tMoon:{value:moonFace()},uPole:{value:POLE},uOpen:GLOBALS.uOpen},vertexShader:`varying vec3 vDir;
      void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #ifdef USE_REVERSEDEPTHBUF
          gl_Position.z = 0.0;                    // as far away as can be: seen where nothing else is
        #else
          gl_Position.z = gl_Position.w;
        #endif
      }`,fragmentShader:`varying vec3 vDir;
      uniform vec3 uCam, uPole; uniform float uClouds, uAsLight, uOpen; uniform sampler2D tMoon;
      ${CLOUD_GLSL}
      ${SKY_GLSL}
      void main() {
        vec3 d = normalize(vDir);
        float cover;
        vec3 col = skyRadiance(d, uCam, uClouds, cover);
        col += vec3(1.0, 0.94, 0.82) * smoothstep(0.99955, 0.99985, dot(d, uSunDir)) * 12.0 * (1.0 - cover) * smoothstep(0.9, 1.0, uNight.y);   // sun disc
        vec3 mv = d - uSunDir; float mr = length(mv) * ${(1/.007).toFixed(2)}, me = fwidth(mr);
        if (uNight.z > 0.0 && mr < 1.0 + 2.0 * me && uAsLight < 0.5) {      // the moon, a little larger than life (0.40°); its north towards the pole star, a day or two before full: the sunlit side is the western one
          vec3 up = normalize(uPole - uSunDir * dot(uPole, uSunDir)), right = cross(uSunDir, up); vec2 q = vec2(dot(mv, right), dot(mv, up)) * ${(1/.007).toFixed(2)};
          float lit = smoothstep(-0.06, 0.22, dot(vec3(q, sqrt(max(1.0 - dot(q, q), 0.0))), vec3(0.34, 0.06, 0.94)));
          float face = textureLod(tMoon, q * 0.5 + 0.5, log2(max(me * 64.0, 1.0))).r;                       // (however wide the eye is open one sees its seas; its dark rim is as bright as the air before it)
          col = mix(col, vec3(1.0, 0.965, 0.89) * (0.24 + 0.86 * face) * 1.3 / uOpen, lit * (1.0 - smoothstep(1.0 - me, 1.0 + me, mr)) * (1.0 - cover) * uNight.z);
        }
        if (uAsLight > 0.5) {      // the light of the sky: white clouds between the blue, and below the horizon sunlit land, not haze
          col = mix(col, vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))) * vec3(1.14, 1.10, 1.03), 0.50);
          col = mix(col, vec3(0.330, 0.300, 0.205) * (1.0 - 0.45 * uWeather.x), smoothstep(0.03, -0.10, d.y));
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}var HAZE_H=1100,MIST={x:0,y:9,z:.8,w:0},FOG_SUN={x:0,y:1,z:0};function installAerialHaze(sunDir){if(!THREE2.ShaderChunk.fog_fragment.includes("vFogWorld")){Object.assign(FOG_SUN,{x:sunDir.x,y:sunDir.y,z:sunDir.z});for(let lib of[THREE2.UniformsLib.fog,...Object.values(THREE2.ShaderLib).map(l=>l.uniforms)])lib&&"fogDensity"in lib&&(lib.fogMist={value:MIST},lib.fogSun={value:FOG_SUN});THREE2.ShaderChunk.fog_pars_vertex=`#ifdef USE_FOG
  varying float vFogDepth;
  varying vec3 vFogWorld;
#endif`,THREE2.ShaderChunk.fog_vertex=`#ifdef USE_FOG
    vFogDepth = - mvPosition.z;
    vFogWorld = transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz);
  #endif`,THREE2.ShaderChunk.fog_pars_fragment=`#ifdef USE_FOG
    uniform vec3 fogColor;
    varying float vFogDepth;
    varying vec3 vFogWorld;
    #ifdef FOG_EXP2
      uniform float fogDensity;
      uniform vec4 fogMist;
      uniform vec3 fogSun;
      // Drawn straight to the screen (quality "fast"), the haze meets finished colours, and three hands its colour over in the screen's numbers: back to light, and at the end the same way as the picture.
      #ifdef TONE_MAPPING
        vec3 fogLight(vec3 c) { return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }
        vec3 fogSeen(vec3 c) { return linearToOutputTexel(vec4(toneMapping(c), 1.0)).rgb; }
      #else
        vec3 fogLight(vec3 c) { return c; }
        vec3 fogSeen(vec3 c) { return c; }
      #endif
    #else
      uniform float fogNear;
      uniform float fogFar;
    #endif
  #endif`,THREE2.ShaderChunk.fog_fragment=`#ifdef USE_FOG
    #ifdef FOG_EXP2
      // optical depth through haze of density fogDensity * exp(-y / H) along the view ray
      vec3 fogRay = vFogWorld - cameraPosition;
      float fogLen = length(fogRay), fogB = 1.0 / ${HAZE_H.toFixed(1)};
      // (as a difference of the densities at both ends: exp(-k) alone overflows to inf for cameras above ~97 km,
      // and inf * 0 turned the whole view black when zoomed far out)
      float fogK = fogRay.y * fogB, fogH0 = max(cameraPosition.y, 0.0) * fogB;
      float fogE0 = exp(-fogH0);
      float fogOd = fogDensity * fogLen * (abs(fogK) > 1e-3 ? (fogE0 - exp(-(fogH0 + fogK))) / fogK : fogE0);
      float fogFactor = 1.0 - exp(-fogOd * (0.55 + 0.45 * smoothstep(0.1, 1.3, fogOd)));        // (the first kilometres stay clear)
      vec3 fogDir = fogRay / max(fogLen, 1.0);
      float fogMu = dot(fogDir, fogSun);
      float fogMie = 0.42 * pow(max(fogMu, 0.0), 6.0) + 0.16 * max(fogMu, 0.0) * max(fogMu, 0.0);
      // (a little darker than the sky at the horizon; humid air is whitish, only a rest of blue)
      vec3 fogBase = fogLight(fogColor); float fogTint = 1.0 - min(fogMist.w, 1.0), fogDay = 1.0 - 0.97 * clamp(fogMist.w - 1.0, 0.0, 1.0);
      vec3 fogCol = mix(fogBase * mix(vec3(1.0), vec3(0.86, 0.92, 0.98), fogTint), vec3(1.0, 0.84, 0.62), 0.5 * clamp(fogMie, 0.0, 1.0) * fogTint);
      fogCol = mix(fogCol, fogBase * vec3(0.72, 0.84, 1.0), 0.5 * max(-fogMu, 0.0) * fogTint);
      // where haze hides all, it has the colour of the sky behind it (skyRadiance): no line along the horizon
      fogCol = fogSeen(mix(fogCol, fogBase * (1.0 - 0.1 * smoothstep(0.0, 0.15, -fogDir.y)) + fogMie * fogTint * vec3(0.19, 0.152, 0.099), smoothstep(1.1, 3.0, fogOd)));
    #else
      vec3 fogCol = fogColor;
      float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
    #endif
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogCol, fogFactor );
    #ifdef FOG_EXP2
      if (fogMist.x > 0.0) {
        // ground mist: density fogMist.x * exp(-y / fogMist.y), integrated between the camera and the point
        float mH = fogMist.y, mh0 = max(cameraPosition.y, 0.0), mh1 = max(vFogWorld.y, 0.0);
        float me0 = exp(-mh0 / mH), me1 = exp(-mh1 / mH);
        float mOd = abs(mh1 - mh0) > 0.05 ? fogLen * mH * (me1 - me0) / (mh0 - mh1) : fogLen * me1;
        // in banks: thicker over some fields, thin over others (as it lies at the point seen)
        vec2 mq = vFogWorld.xz / 380.0, mr = mat2(0.8, -0.6, 0.6, 0.8) * vFogWorld.xz / 157.0;
        float bank = 0.5 + 0.5 * sin(mq.x * 1.7 + 1.3 * sin(mq.y * 1.1)) * sin(mq.y * 1.9 + 0.8 * sin(mq.x * 0.7));
        bank = clamp(bank * (0.75 + 0.5 * (0.5 + 0.5 * sin(mr.x + 1.7 * sin(mr.y * 0.6)) * sin(mr.y * 1.3 + sin(mr.x * 0.8)))), 0.0, 1.0);
        mOd *= fogMist.x * mix(1.0, bank * bank * 2.4, fogMist.z);
        float mistF = 1.0 - exp(-mOd);
        // lit by the low sun: bright, warm where it is backlit
        vec3 mistCol = mix(fogBase * vec3(0.92, 0.94, 0.97) + 0.03 * fogDay, fogBase * vec3(1.3, 1.08, 0.82) + 0.06 * fogDay, clamp(fogMie * 1.8, 0.0, 1.0));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogSeen(mistCol), mistF);
      }
    #endif
  #endif`}}import*as THREE3 from"three";var WIND={uniform:{value:new THREE3.Vector4(.94,-.34,.45,0)},target:.45,levels:{calm:.12,breeze:.45,strong:1.1},fixed:null,set(v){this.fixed=v==null?null:typeof v=="string"?this.levels[v]??null:v},update(dt,time){let u=this.uniform.value;u.z+=((this.fixed??this.target)-u.z)*Math.min(1,dt*.6),u.w=time},at(x,z){let u=this.uniform.value,t=u.w,a=x*u.x+z*u.y,b=-x*u.y+z*u.x,g=.5+.5*Math.sin(a*.055-t*.62+1.7*Math.sin(b*.023+t*.05)),h=.5+.5*Math.sin(a*.021-t*.23+1.1*Math.sin(b*.011-.7));return u.z*(.45+.75*g*h+.35*h)}},WIND_GLSL=`
uniform vec4 uWind;      // direction x, z, strength, time
// strength of the wind at a place: gusts run with the wind (see WIND.at)
float windGust(vec2 p) {
  float a = dot(p, uWind.xy), b = dot(p, vec2(-uWind.y, uWind.x)), t = uWind.w;
  float g = 0.5 + 0.5 * sin(a * 0.055 - t * 0.62 + 1.7 * sin(b * 0.023 + t * 0.05));
  float h = 0.5 + 0.5 * sin(a * 0.021 - t * 0.23 + 1.1 * sin(b * 0.011 - 0.7));
  return uWind.z * (0.45 + 0.75 * g * h + 0.35 * h);
}
`;export{CLOUD_BASE,CLOUD_THICK,PANO_K,CLOUD_GLSL,cloudUniforms,skyUniforms,RINGS_GLSL,patchCloudShadow,SKY_GLSL,skyMaterial,HAZE_H,MIST,FOG_SUN,installAerialHaze,WIND,WIND_GLSL};
