import"./quick.js";
import{depthOnly,noColour}from"./chunk-JDSDSBFN.js";import{HIDDEN_LAYER}from"./chunk-B5ZOTVVX.js";import{CANAL_GLSL,CANAL_UNIFORMS,CUTS,CUT_GLSL}from"./chunk-SETY5XF2.js";import{warm}from"./chunk-6YFG2TRO.js";import{WIND}from"./chunk-BWZVZWCJ.js";import{GLOBALS,NOISE_GLSL,RAIN_GLSL}from"./chunk-5VY42IJS.js";import{GATE}from"./chunk-TZ6EWNKH.js";import*as THREE from"three";var R=24,UP=46,DOWN=44,BOX=90,FALL=8.8,DRIFT=3.3,CABIN={at:new THREE.Vector4(0,0,0,1),is:new THREE.Vector4},COUNT={high:{streaks:26e3,splashes:13e3,drips:3200,map:512},mid:{streaks:14e3,splashes:5e3,drips:1300,map:384},low:{streaks:4500,splashes:0,drips:0,map:0}},Cover=class{constructor(renderer,world,size){this.renderer=renderer,this.world=world,this.at=new THREE.Vector3(1e9,0,0),this.wanted=this.again=!1,this.age=1e9,this.draws=0;let L=this.light=new THREE.DirectionalLight;L.name="rain",L.shadow.autoUpdate=!1,L.shadow.mapSize.set(size,size);let c=L.shadow.camera;Object.assign(c,{left:-R,right:R,top:R,bottom:-R,near:0,far:UP+DOWN}),c.up.set(0,0,-1),c.updateProjectionMatrix();let depth=new THREE.DepthTexture(size,size,THREE.UnsignedIntType);depth.minFilter=depth.magFilter=THREE.NearestFilter,L.shadow.map=depthOnly(renderer,size,size,depth),this.texel=2*R/size,this.eyes={layers:new THREE.Layers},this.eyes.layers.enable(HIDDEN_LAYER),this.land=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),this.land.onBeforeCompile=sh=>{Object.assign(sh.uniforms,CANAL_UNIFORMS);for(let k of["uHeroBox","uHeroLake","uPitN","uPitAB","uPitCD"])sh.uniforms[k]=CUTS[k];sh.vertexShader=sh.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vRainP; varying float vRainC;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vRainP = (modelMatrix * vec4(transformed, 1.0)).xyz; vRainC = step(2.0, dot(normal, normal));`),sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vRainP; varying float vRainC;
${CANAL_GLSL}${CUT_GLSL}`).replace("#include <map_fragment>","if (cutOut(vec2(vRainP.x, -vRainP.z), vRainC) || inCanal(vec2(vRainP.x, -vRainP.z), vRainP.y)) discard;")},this.land.customProgramCacheKey=()=>"cuulong-rain-land-2",this.road=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),this.road.onBeforeCompile=sh=>{sh.uniforms.uViewPos=GLOBALS.uViewPos,sh.vertexShader=sh.vertexShader.replace("#include <common>",`#include <common>
uniform vec3 uViewPos;`).replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.y += 0.08 + 0.0012 * distance(uViewPos, position);`)},this.road.customProgramCacheKey=()=>"cuulong-rain-road";let maps=renderer.shadowMap,draw=maps.render;maps.render=(lights,scene,camera)=>{draw.call(maps,lights,scene,camera),this.wanted&&scene===world&&maps.enabled&&maps.autoUpdate&&this.draw(draw,maps)}}flats(){let was=[],visit=(o,own)=>{if(!(!o.visible||o.userData.noShadow)){if(o.name==="terrain"?own=this.land:o.name==="roads3d"&&(own=this.road),o.isMesh&&o.receiveShadow&&!o.isInstancedMesh&&!o.isBatchedMesh&&(own||!o.castShadow)){let list=Array.isArray(o.material)?o.material:[o.material];was.push([o,o.castShadow,o.customDepthMaterial,list,list.map(m=>m.shadowSide),o.onBeforeShadow]),o.onBeforeShadow=()=>{},o.castShadow=!0,o.customDepthMaterial=own||o.customDepthMaterial||list[0].userData.depthMaterial;for(let m of list)m.shadowSide=THREE.DoubleSide}for(let c of o.children)visit(c,own)}};return visit(this.world,null),was}draw(draw,maps){let L=this.light,p=this.at,was=this.flats(),left=GATE.skipped,r=this.renderer,clear=r.clear;r.clear=(...x)=>{noColour(r),clear.apply(r,x)},L.position.set(p.x,p.y+UP,p.z),L.target.position.copy(p),L.updateMatrixWorld(),L.target.updateMatrixWorld(),L.shadow.needsUpdate=!0;try{draw.call(maps,[L],this.world,this.eyes)}finally{r.clear=clear;for(let[o,cast,depth,list,sides,before]of was)o.castShadow=cast,o.customDepthMaterial=depth,o.onBeforeShadow=before,list.forEach((m,i)=>{m.shadowSide=sides[i]})}this.again=GATE.skipped>left,this.wanted=!1,this.age=0,this.draws++,GLOBALS.uRainMap.value=L.shadow.map.depthTexture,GLOBALS.uRainBox.value.set(p.x,p.z,1/(2*R),1),GLOBALS.uRainY.value.x=p.y+UP,GLOBALS.uRainY.value.y=UP+DOWN}follow(dt,camera,ahead,flying){this.age+=dt;let t=this.texel,snap=v=>Math.round(v/t)*t,x=snap(camera.position.x+ahead.x*R*.55),z=snap(camera.position.z+ahead.z*R*.55),y=Math.round(camera.position.y),moved=Math.max(Math.abs(x-this.at.x),Math.abs(z-this.at.z),Math.abs(y-this.at.y)*.3);this.age<(flying?.5:.12)||moved<2.5&&this.age<(this.again?.4:2.5)||(this.at.set(x,y,z),this.wanted=!0)}off(){this.wanted=!1,this.age=1e9,GLOBALS.uRainBox.value.w=0}},HEAD=`
attribute vec4 aDrop; uniform vec3 uCam, uMod, uGone, uWay, uAhead; uniform float uRain, uPx, uTime;
varying vec4 vQ; varying vec3 vS;
#include <common>
#include <packing>
#include <logdepthbuf_pars_vertex>
${RAIN_GLSL}
// a place that is fixed to the ground (or falls with the rain), taken from the box of side B round the viewer; from the viewer, in m
vec3 inBox(vec3 at, float B, vec3 shift) { return mod(at * B - uMod - shift + 0.5 * B, B) - 0.5 * B + shift; }
void put(vec3 p) { gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * p, 1.0); }
void hide() { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }
uniform vec4 uCabin, uCabinIs;
bool indoors(vec3 p) { vec2 q = p.xz - uCabin.xy; float a = dot(q, uCabin.zw); return uCabinIs.x > 0.5 && abs(q.x * uCabin.w - q.y * uCabin.z) < uCabinIs.y && a > uCabinIs.z && a < uCabinIs.w; }
`,TAIL=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`,STREAK_V=`${HEAD}
void main() {
  float k = aDrop.w, s = fract(k * 61.0), own = 0.86 + 0.28 * s, B = k < 0.16 ? 10.0 : k < 0.5 ? 30.0 : 90.0;
  vec3 p = inBox(aDrop.xyz + uGone * (own / B), B, uAhead * B), W = uCam + p;
  bool shown = fract(k * 977.0) < uRain;
  for (int i = 0; i < 4; i++) { float h = i == 0 ? 0.0 : i == 1 ? 1.0 : i == 2 ? 2.8 : 6.5; if (rainTop(W.xz - uRainY.zw * h) > W.y + h + 0.05) shown = false; }      // under a roof
  vec3 axis = -uWay * own * (B < 20.0 ? 0.020 : B < 60.0 ? 0.034 : 0.062), m = p + axis * position.y;      // the way it goes while the eye looks
  float d = max(length(m), 0.2), wide = 0.0020 + 0.0024 * s * s, px = d * uPx, w = max(wide, 1.15 * px);
  vec3 side = cross(axis, m); side /= max(length(side), 1e-5);
  vQ = vec4(position.xy, 0.0, 0.0);
  vS = vec3(pow(min(wide / (1.15 * px), 1.0), 0.6) * smoothstep(0.4, 1.6, d) * (1.0 - smoothstep(0.36, 0.5, length(p - uAhead * B) / B)), 0.0, 0.0);
  put(m + side * position.x * 0.62 * w);
  if (!shown || vS.x < 0.004 || indoors(p) || indoors(p + axis)) hide();
  #include <logdepthbuf_vertex>
}`,STREAK_F=`
varying vec4 vQ; varying vec3 vS; uniform vec3 uTint; uniform float uStrong;
#include <common>
#include <logdepthbuf_pars_fragment>
void main() {
  #include <logdepthbuf_fragment>
  float a = (1.0 - vQ.x * vQ.x) * smoothstep(0.0, 0.10, vQ.y) * pow(max(1.0 - vQ.y, 0.0), 0.8);
  gl_FragColor = vec4(uTint, a * vS.x * uStrong);
  ${TAIL}
}`,BURST=`
float burst(vec2 q, float t, float s, float px) {
  if (t <= 0.0 || t >= 1.0) return 0.0;
  float a = 0.0, t0 = max(t - 0.06, 0.0), r = 0.12 + 0.30 * sqrt(t);
  for (int j = 0; j < 7; j++) {                                      // all fall alike, but each was thrown differently: T = when it is down again
    float g = float(j); vec3 h = fract(vec3(s * (13.13 + 7.71 * g) + 0.37 * g, s * (5.31 + 3.97 * g) + 0.61 * g, s * 17.3 + 0.618 * g));
    float T = 0.30 + 0.70 * h.y, w0 = 0.010 + 0.026 * h.x * h.x, vx = h.z * 1.9 - 0.95;
    vec2 p1 = vec2(vx * (0.10 + 0.85 * t), 3.5 * t * (T - t)), p0 = vec2(vx * (0.10 + 0.85 * t0), 3.5 * t0 * (T - t0)), d = p1 - p0, w = q - p0;
    a = max(a, (1.0 - smoothstep(0.4 * w0, w0 + 0.014, length(w - d * clamp(dot(w, d) / max(dot(d, d), 1e-5), 0.0, 1.0)))) * (0.35 + 0.65 * h.x) * step(t, T));
  }
  float rim = 0.34 * exp(-q.x * q.x / (r * r) - q.y * q.y * 150.0) * (1.0 - t), haze = 0.34 * exp(-q.x * q.x * 6.0 - q.y * q.y * 5.0);
  return mix(haze, max(a, rim), smoothstep(5.0, 16.0, px)) * (1.0 - t * t);
}`,SPLASH_V=`${NOISE_GLSL}${HEAD}
uniform float uTexel;
void main() {
  float k = aDrop.w, s = fract(k * 61.0), B = k < 0.42 ? 5.0 : k < 0.78 ? 15.0 : 45.0, P = 0.36 + 0.24 * s, T = uTime / P + aDrop.z * 37.0, n = floor(T), t = (T - n) * P;
  highp vec2 id = floor(aDrop.xy * 255.0 + 0.5); vec2 h = vec2(dice(id + vec2(n * 7.0, n * 13.0)), dice(id.yx + vec2(n * 11.0 + 3.0, n * 5.0 + 91.0)));      // every time in another place
  vec3 p = inBox(vec3(h.x, 0.0, h.y), B, vec3(uAhead.x, 0.0, uAhead.z) * B); vec2 W = uCam.xz + p.xz;
  float y = rainTop(W), e = 1.5 * uTexel, step1 = max(abs(rainTop(W + vec2(e, 0.0)) - y), abs(rainTop(W + vec2(0.0, e)) - y));
  p.y = y - uCam.y; float d = length(p), big = (0.6 + 0.8 * s * s) * (B < 10.0 ? 1.0 : B < 20.0 ? 1.25 : 1.9);
  bool shown = y > -9e4 && p.y < 3.0 && step1 < 0.3 && fract(k * 977.0) < uRain && !indoors(p);
  float fade = 1.0 - smoothstep(0.34, 0.5, length(p.xz - uAhead.xz * B) / B);
  // it stands up and turns to the viewer
  vec3 dir = p / max(d, 1e-3), right = normalize(cross(dir, vec3(0.0, 1.0, 0.0)) + 1e-5), up = normalize(mix(vec3(0.0, 1.0, 0.0), cross(right, dir), smoothstep(0.5, 0.95, -dir.y)));
  vec2 own = vec2(0.050, 0.075) * big, size = max(own, vec2(1.6, 2.2) * d * uPx);
  float px = size.y / (d * uPx), age = t / (0.13 + 0.09 * s);
  vec2 q = position.xy; if (px > 18.0) q *= min(vec2(max(0.16 + 0.82 * age, 0.18 + 0.45 * sqrt(age)), 3.5 * age * (1.0 - age) + 0.14), 1.0);      // no bigger than what flies at this moment: most of the square would be empty
  vQ = vec4(q, px, age); vS = vec3(h.x, fade * min(1.0, own.y / size.y + 0.15), 0.0);
  p += right * q.x * size.x + up * (q.y * size.y - 0.04 * size.y); shown = shown && age < 1.0;
  put(p);
  if (!shown || vS.y < 0.01) hide();
  #include <logdepthbuf_vertex>
}`,SPLASH_F=`
varying vec4 vQ; varying vec3 vS; uniform vec3 uTint; uniform float uStrong;
#include <common>
#include <logdepthbuf_pars_fragment>
${BURST}
void main() {
  #include <logdepthbuf_fragment>
  float a = burst(vQ.xy, vQ.w, vS.x, vQ.z);
  a *= vS.y * uStrong; if (a < 0.004) discard;
  gl_FragColor = vec4(uTint * 1.12, min(a, 1.0));
  ${TAIL}
}`,DRIP_V=`${HEAD}
uniform float uDrip;
void main() {
  const float B = ${(BOX/4).toFixed(1)}; float k = aDrop.w, s = fract(k * 61.0);
  vec3 p = inBox(vec3(aDrop.x, 0.0, aDrop.y), B, vec3(uAhead.x, 0.0, uAhead.z) * B); vec2 W = uCam.xz + p.xz, at = W;
  // the nearest edge from here: walk out on six ways until the height jumps
  float y0 = rainTop(W), hi = 0.0, lo = 0.0, a0 = aDrop.z * 6.2832, was[6]; bool found = false;
  for (int j = 0; j < 6; j++) was[j] = y0;
  for (int r = 1; r <= 6; r++) for (int j = 0; j < 6; j++) {
    float an = a0 + 1.0472 * float(j); vec2 dir = vec2(cos(an), sin(an)), q = W + dir * (0.11 * float(r)); float y = rainTop(q), b = was[j];
    if (!found && y > -9e4 && b > -9e4 && abs(y - b) > 1.0) { found = true; hi = max(y, b); lo = min(y, b); at = q - dir * (y < b ? 0.035 : 0.085); }
    was[j] = y;
  }
  float H = hi - lo, fall = sqrt(H / 4.905), P = fall + mix(1.6, 0.22, uDrip * uDrip) * (0.5 + 1.5 * s), t = fract(uTime / P + aDrop.z * 17.0) * P;
  bool shown = found && H < 11.0 && hi < uCam.y + 9.0 && fract(k * 977.0) < 0.35 + 0.65 * uDrip && uDrip > 0.02;
  p.xz = at - uCam.xz; shown = shown && !indoors(p);
  if (position.z < 0.5) {                                          // the falling drop
    float v = 9.81 * t, len = 0.012 + 0.017 * v; p.y = hi - 4.905 * t * t - uCam.y + position.y * min(len, 4.905 * t * t);
    float d = max(length(p), 0.2), w = max(0.0048, 1.2 * d * uPx); vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), p) + 1e-5);
    vQ = vec4(position.xy, 0.0, 0.0); vS = vec3(s, min(1.0, 0.45 + 0.0048 / (1.2 * d * uPx)) * smoothstep(0.3, 0.8, d), 0.0); p += side * position.x * 0.5 * w; shown = shown && t < fall;
  } else {                                                         // and where it lands
    p.y = lo - uCam.y; float d = length(p); vec2 size = max(vec2(0.075, 0.10) * (0.7 + 0.6 * s), vec2(1.3, 1.8) * d * uPx);
    vec3 dir = p / max(d, 1e-3), right = normalize(cross(dir, vec3(0.0, 1.0, 0.0)) + 1e-5), up = normalize(mix(vec3(0.0, 1.0, 0.0), cross(right, dir), smoothstep(0.5, 0.95, -dir.y)));
    vQ = vec4(position.xy, 1.0, (t - fall) / 0.2); vS = vec3(fract(s * 7.0), 1.0, 0.0); p += right * position.x * size.x + up * position.y * size.y; shown = shown && vQ.w >= 0.0 && vQ.w < 1.0;
  }
  vS.y *= 1.0 - smoothstep(0.36, 0.5, length(p.xz - uAhead.xz * B) / B);
  put(p);
  if (!shown || vS.y < 0.01) hide();
  #include <logdepthbuf_vertex>
}`,DRIP_F=`
varying vec4 vQ; varying vec3 vS; uniform vec3 uTint; uniform float uStrong;
#include <common>
#include <logdepthbuf_pars_fragment>
${BURST}
void main() {
  #include <logdepthbuf_fragment>
  float a = vQ.z < 0.5 ? (1.0 - vQ.x * vQ.x) * smoothstep(0.0, 0.12, vQ.y) * (1.0 - 0.7 * vQ.y) : burst(vQ.xy, vQ.w, vS.x, 30.0);
  a *= vS.y * uStrong; if (a < 0.004) discard;
  gl_FragColor = vec4(uTint * 1.15, min(a, 1.0));
  ${TAIL}
}`;function many(n,squares){let g=new THREE.InstancedBufferGeometry,pos=[],idx=[],r=new Uint16Array(n*4);for(let k=0;k<squares;k++)pos.push(-1,0,k,1,0,k,-1,1,k,1,1,k),idx.push(4*k,4*k+1,4*k+2,4*k+2,4*k+1,4*k+3);for(let i=0;i<r.length;i++)r[i]=Math.random()*65535;return g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)),g.setIndex(idx),g.setAttribute("aDrop",new THREE.InstancedBufferAttribute(r,4,!0)),g.instanceCount=n,g.boundingSphere=new THREE.Sphere(new THREE.Vector3,1e9),g}var Rain=class{constructor({renderer,scene,tier="high"}){let n=COUNT[tier]||COUNT.high;this.renderer=renderer,this.scene=scene,this.group=new THREE.Group,this.group.name="rain",this.group.visible=!1,Object.assign(this.group.userData,{noShadow:!0,noReflect:!0});let u=this.u={uCam:{value:new THREE.Vector3},uMod:{value:new THREE.Vector3},uGone:{value:new THREE.Vector3},uWay:{value:new THREE.Vector3(0,-FALL,0)},uAhead:{value:new THREE.Vector3},uRain:{value:0},uDrip:{value:0},uPx:{value:.001},uTime:{value:0},uTexel:{value:.1},uTint:{value:new THREE.Color(.6,.62,.65)},uRainMap:GLOBALS.uRainMap,uRainBox:GLOBALS.uRainBox,uRainY:GLOBALS.uRainY,uNoise4:GLOBALS.uNoise4,uCabin:{value:CABIN.at},uCabinIs:{value:CABIN.is}},layer=(name,count,squares,vertexShader,fragmentShader,strong)=>{let m=new THREE.Mesh(many(count,squares),new THREE.ShaderMaterial({transparent:!0,depthWrite:!1,fog:!1,side:THREE.DoubleSide,forceSinglePass:!0,uniforms:{...u,uStrong:{value:strong}},vertexShader,fragmentShader}));return m.name=name,m.frustumCulled=!1,m.renderOrder=6,Object.assign(m.userData,{noShadow:!0,noReflect:!0}),this.group.add(m),m};this.streaks=layer("rain-streaks",n.streaks,1,STREAK_V,STREAK_F,.42),n.splashes&&(this.cover=new Cover(renderer,scene,n.map),u.uTexel.value=this.cover.texel,this.splashes=layer("rain-splashes",n.splashes,1,SPLASH_V,SPLASH_F,.62),this.drips=layer("rain-drips",n.drips,2,DRIP_V,DRIP_F,.75)),scene.add(this.group),this.last=new THREE.Vector3,this.way=new THREE.Vector3,this.ahead=new THREE.Vector3,this.size=new THREE.Vector2,this.time=0}prepare(){return this.ready||=warm(this.group,{depth:!1,priority:1})}update(dt,camera,{rain,wet,tint,above=0}){let p=camera.position,u=this.u,cv=this.way.copy(p).sub(this.last).divideScalar(Math.max(dt,.001)),speed=cv.length();this.last.copy(p);let drip=Math.max(rain,wet>.12?.75*wet:0),on=(rain>.02||drip>.02)&&p.y<2500;if((on||rain>0)&&this.prepare(),this.group.visible=on,!on){this.cover?.off();return}this.time+=dt,u.uTime.value=this.time;let w=WIND.uniform.value,gust=WIND.at(p.x,p.z)*DRIFT,vx=w.x*gust,vz=w.y*gust;if(u.uGone.value.x+=vx*dt,u.uGone.value.y-=FALL*dt,u.uGone.value.z+=vz*dt,u.uGone.value.y<-16e3&&u.uGone.value.set(0,0,0),speed>22&&cv.multiplyScalar(speed>400?0:22/speed),u.uWay.value.set(vx-cv.x,-FALL-cv.y,vz-cv.z),GLOBALS.uRainY.value.z=vx/FALL,GLOBALS.uRainY.value.w=vz/FALL,u.uCam.value.copy(p),u.uMod.value.set(p.x-Math.floor(p.x/BOX)*BOX,p.y-Math.floor(p.y/BOX)*BOX,p.z-Math.floor(p.z/BOX)*BOX),camera.getWorldDirection(this.ahead),u.uAhead.value.copy(this.ahead).multiplyScalar(.36),this.renderer.getDrawingBufferSize(this.size),u.uPx.value=2*Math.tan(camera.fov*Math.PI/360)/Math.max(this.size.y,1),u.uRain.value=rain,u.uDrip.value=drip,u.uTint.value.copy(tint),this.streaks.visible=rain>.02,this.cover){let near=above<45&&this.renderer.shadowMap.enabled;near?this.cover.follow(dt,camera,this.ahead,speed>15):this.cover.off(),this.splashes.visible=near&&rain>.02&&this.cover.draws>0,this.drips.visible=near&&this.cover.draws>0}}};export{CABIN,Rain};
