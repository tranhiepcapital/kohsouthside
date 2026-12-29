import"./quick.js";
import{CLOUD_BASE,CLOUD_THICK,PANO_K,WIND,WIND_GLSL,cloudUniforms,patchCloudShadow}from"./chunk-BWZVZWCJ.js";import{GLOBALS,NOISE_GLSL}from"./chunk-5VY42IJS.js";import{squeeze}from"./chunk-64CBDHGD.js";import{fetchBuffer,letGo,mapBitmap}from"./chunk-S7NQCGDA.js";import{whole}from"./chunk-TZ6EWNKH.js";import{staticShape}from"./chunk-GLAOQACP.js";var limits={high:200,mid:130,low:70,phone:24},held=new Map,detached=[],queue=[],shapes={bytes:0,limit:0,dropped:0,longest:0,pending:0};function charge(g,bytes){shapes.bytes+=bytes;function give(){shapes.bytes-=bytes,g.removeEventListener("dispose",give)}g.addEventListener("dispose",give)}function remember(key,distance,drop){held.set(key,{key,distance,drop})}function forget(key){held.delete(key)}function retire(g){detached.push(g)}var x,z,next=0,cx,cz,until=0;function trimShapes(p,now2,flying,tier){if(shapes.limit=(limits[tier]||limits.mid)*1048576,(flying||x===void 0||Math.abs(x-p.x)+Math.abs(z-p.z)>300)&&(until=now2+(tier==="phone"?1200:5e3)),x=p.x,z=p.z,now2<until){next=0;return}if(now2<next&&!queue.length&&!detached.length)return;let start=performance.now();if(!next||!queue.length&&now2>=next||Math.abs(cx-x)+Math.abs(cz-z)>50){queue.length=0,next=now2+350,cx=x,cz=z;let min=shapes.bytes>shapes.limit?0:2e3;for(let q of held.values())q.d=q.distance(p),q.d>min&&queue.push(q);queue.sort((a,b)=>a.d-b.d)}let n=0;for(;n<4&&(queue.length||detached.length)&&performance.now()-start<1.5;){if(detached.length&&(n%2===0||!queue.length))detached.pop().dispose();else{let q=queue.pop();if(held.get(q.key)!==q||!(q.distance(p)>(shapes.bytes>shapes.limit?0:2e3)))continue;q.drop(),held.delete(q.key)}n++,shapes.dropped++}return shapes.pending=detached.length+queue.length,shapes.longest=Math.max(shapes.longest,performance.now()-start),!0}import*as THREE2 from"three";import*as THREE from"three";var now={t:1},AROUND={value:new THREE.Vector4(11,5,14,1)};function lookAround(houses,dt=.3){let x2=Math.min(Math.max((houses-8)/24,0),1),want=x2*x2*(3-2*x2),t=now.t+=(want-now.t)*Math.min(1,dt*.8);AROUND.value.set(36-25*t,2+3*t,8+6*t,t)}var sheenUniforms=()=>({uAround:AROUND,uSheenH:GLOBALS.uHorizon,uSheenZ:GLOBALS.uZenith,tSheenA:GLOBALS.uSkyA,tSheenB:GLOBALS.uSkyB,uSheenP:GLOBALS.uPano,uSheenA:GLOBALS.uPanoA,uSheenB:GLOBALS.uPanoB}),AROUND_GLSL=`
uniform vec4 uAround; uniform vec3 uSheenH, uSheenZ, uSheenA, uSheenB; uniform vec4 uSheenP; uniform sampler2D tSheenA, tSheenB;
vec2 sheenAt(vec3 d, vec3 p, vec3 org) {                  // (panoAt in render/atmosphere.js)
  const float H = ${(CLOUD_BASE+.3*CLOUD_THICK).toFixed(1)}; vec3 q = d * ((H - p.y) / max(d.y, 0.01)) + p - org; q.y = H - org.y; q = normalize(q);
  return vec2(atan(q.z, q.x) * 0.15915494 + 0.5, pow(max(asin(q.y) * 0.63661977, 0.0), ${(1/PANO_K).toFixed(5)}));
}
vec3 mirrored(vec3 r, vec3 p, float h, float rough, float foot, float own, float even, vec3 sun, vec3 sky) {
  float wide = foot + 2.0 * rough * rough, l = max(length(r.xz), 1e-3), e = r.y / l, D = uAround.x, town = uAround.w, y = h + e * D, s = D * (0.012 + wide);
  float n = mix(floor(pnoise((p.xz + r.xz * (D / l)) * 0.13) * 9.0) * 0.111, 0.5, max(max(smoothstep(0.1, 0.5, foot), 0.8 * own), even)), k = mix(fract(n * 5.3), 0.5, max(0.8 * own, even));      // one house after the other, each its own height and colour
  float top = mix(uAround.y, uAround.z, n);
  vec3 front = mix(mix(vec3(0.050, 0.075, 0.028), vec3(0.085, 0.105, 0.045), k), mix(vec3(0.24, 0.215, 0.18), vec3(0.60, 0.55, 0.46), k), town);
  front *= (sun * mix(0.08, 0.24, mix(fract(k * 3.7), 0.5, max(0.8 * own, even))) + sky * 1.2) * mix(1.0, mix(0.35, 1.0, smoothstep(0.4 - s, 3.4 + s, y)), town);      // (open shops and awnings: dark at the foot)
  float d = h / max(-e, 1e-3);                              // where the look down meets the ground: m from here
  vec3 ground = mix(vec3(0.17, 0.175, 0.10), vec3(0.32, 0.30, 0.27), town) * (sun * 0.20 + sky * 1.2) * mix(1.0, 0.06 + 0.94 * smoothstep(0.0, 2.0, d), own);
  float up = max(r.y, 0.0), lod = log2(max(wide * 0.15915494 * float(textureSize(tSheenA, 0).x), 1.0));
  vec4 c = mix(textureLod(tSheenA, sheenAt(r, p, uSheenA), lod) * vec4(uSheenP.zzz, 1.0), textureLod(tSheenB, sheenAt(r, p, uSheenB), lod) * vec4(uSheenP.www, 1.0), uSheenP.x) * (uSheenP.y * smoothstep(0.004, 0.02, up));
  vec3 light = mix(uSheenH, uSheenZ, 1.0 - exp(-4.4 * up)) * (1.0 - c.a) + c.rgb;
  return mix(mix(front, light, smoothstep(top - s, top + s, y)), ground, 1.0 - smoothstep(-s, s, y));
}`,SHINE=(h,own,glass=!1)=>`${glass?`
vec3 sheenGlass = vec3(0.0); float sheenOn = 0.0;`:""}
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular ) && NUM_DIR_LIGHTS > 0 && NUM_HEMI_LIGHTS > 0
  { vec3 sheenR = reflect(-geometryViewDir, normal) * mat3(viewMatrix); float sheenF = min(length(fwidth(sheenR)), 1.0), dull = smoothstep(0.30, 0.50, material.roughness);
    if (dull < 1.0) {
      vec3 m = mirrored(sheenR, cloudWP, ${h}, material.roughness, sheenF, ${own}, smoothstep(0.6, 0.9, dot(normal, viewMatrix[1].xyz)), directionalLights[0].color, hemisphereLights[0].skyColor); radiance = mix(m, radiance, dull);${glass?`
      sheenGlass = m; sheenOn = RAIN_OPEN * step(craftRough, 0.06);`:""}
    }
  }
#endif`,COATS=window=>`#include <lights_physical_fragment>
  if (craftL == ${window}) material.specularColor = vec3(0.08); else if (vCm.z < -4.5) material.specularColor = vec3(0.055);`,PANE=`
  { float f = 0.08 + 0.92 * pow(1.0 - min(abs(dot(geometryViewDir, normal)), 1.0), 5.0), a = 1.0 - (1.0 - f) * 0.95;
    outgoingLight = mix(outgoingLight, (sheenGlass * f + reflectedLight.directSpecular + outgoingLight * 0.05) / a, sheenOn); diffuseColor.a = mix(diffuseColor.a, a, sheenOn); }
  #include <opaque_fragment>`;var PRINT=64,WINDOW=65,BARS=66,LEAF=67,NAME=68,MAX=64,RIBS={tin:28,tinWorn:16,tinRust:61,tinBox:10,fibro:13},PLAIN=new Set(["wall","wallOld","wallPeel","cement","concrete","asphalt","asphaltWorn","asphaltCrack","concreteRoad","terrazzo","granite","burlap"]),Homes=class{constructor(rows=64){this.w=128,this.n=128*rows,this.data=new Float32Array(this.n*4),this.full=new Float32Array(this.n),this.texture=new THREE2.DataTexture(this.data,this.w,rows,THREE2.RGBAFormat,THREE2.FloatType),this.texture.needsUpdate=!0,this.free=Array.from({length:this.n},(_,i)=>this.n-1-i)}take(x2,y,z2,shown=1,extra=0){let i=this.free.pop();return i===void 0?-1:(this.full[i]=1+Math.round(extra),this.data.set([x2,y,z2,shown?this.full[i]:0],i*4),this.texture.needsUpdate=!0,i)}_set(i,w){this.data[i*4+3]!==w&&(this.data[i*4+3]=w,this.texture.needsUpdate=!0)}show(i,on){i>=0&&this._set(i,on?this.full[i]:0)}shown(i){return this.data[i*4+3]>0}near(i,on){i<0||(this.full[i]=this.full[i]%100+(on?100:0),this.data[i*4+3]>0&&this._set(i,this.full[i]))}give(i){i>=0&&(this._set(i,0),this.free.push(i))}},HOMES=new Homes,U={tCraftC:{value:null},tCraftN:{value:null},tPrint:{value:null},tNames:{value:null},tWeather:{value:null},uCraft:{value:Array.from({length:MAX},()=>new THREE2.Vector4(1,0,0,1))},tHome:{value:HOMES.texture},uCraftTime:{value:0}},BOARDS={school:["#1b4f9c","#ffffff","#ffffff"],nursery:["#1e7a55","#ffffff","#ffe25a"],college:["#1b4f9c","#ffffff","#ffffff"],hospital:["#eef0ec","#1b4f9c","#c01f1f"],clinic:["#eef0ec","#c01f1f","#1b4f9c"],office:["#b01c1a","#ffdc4a","#ffdc4a"],police:["#b01c1a","#ffdc4a","#ffdc4a"],culture:["#b01c1a","#ffdc4a","#ffffff"],post:["#1c5fa8","#ffffff","#ffdc4a"],bank:["#1f6b4a","#ffffff","#ffffff"],station:["#1b4f9c","#ffffff","#ffdc4a"],store:["#c9271f","#ffffff","#ffe25a"],fuel:["#1c5fa8","#ffffff","#ffffff"],works:["#2c5a86","#ffffff","#ffffff"],market:[null,"#8c1f1c","#8c1f1c"],marketLight:["#2f8fc4","#ffffff","#ffe25a"]},Names=class{constructor(){this.w=1024,this.h=2048,this.free=Array.from({length:32},(_,i)=>31-i),this.used=new Map}take(kind,lines){let key=kind+"|"+lines.join("|"),old=this.used.get(key);if(old)return old.n++,old.board;let slot=this.free.pop();if(slot===void 0||!this.renderer)return slot!==void 0&&this.free.push(slot),null;let x2=(slot&1)*512,y=(slot>>1)*128,[ground]=BOARDS[kind]||BOARDS.office;this.write(kind,lines,x2,y);let e={n:1,slot,board:{key,plate:!!ground,uv:[(x2+2)/this.w,(y+2)/this.h,(x2+510)/this.w,(y+126)/this.h]}};return this.used.set(key,e),e.board}give(board){let e=board&&this.used.get(board.key);e&&!--e.n&&(this.used.delete(board.key),this.free.push(e.slot))}write(kind,lines,x2,y){let[ground,c1,c2]=BOARDS[kind]||BOARDS.office,two=lines[0]&&lines[1],c=this.canvas||=Object.assign(document.createElement("canvas"),{width:512,height:128}),g=c.getContext("2d",{willReadFrequently:!0});g.clearRect(0,0,512,128),ground&&(g.fillStyle=ground,g.fillRect(0,0,512,128),g.strokeStyle=c1,g.lineWidth=3,g.strokeRect(7,7,498,114)),g.textAlign="center",g.textBaseline="alphabetic";let put=(text,size,base,colour)=>{g.font=`700 ${size}px Arial, "Helvetica Neue", "Liberation Sans", sans-serif`,g.fillStyle=colour;let w=g.measureText(text).width,k=Math.min(1,474/w);g.save(),g.translate(256,base),g.scale(k,k<.62?.62+.38*k:1),g.fillText(text,0,0),g.restore()};two?(put(lines[0],31,47,c1),put(lines[1],50,103,c2)):put(lines[0]||lines[1],58,86,c1);let r=this.renderer,gl=r.getContext();r.state.activeTexture(gl.TEXTURE0),r.state.bindTexture(gl.TEXTURE_2D,r.properties.get(this.texture).__webglTexture),gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!1),gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE),gl.pixelStorei(gl.UNPACK_ALIGNMENT,4),gl.texSubImage2D(gl.TEXTURE_2D,0,x2,y,gl.RGBA,gl.UNSIGNED_BYTE,c),gl.generateMipmap(gl.TEXTURE_2D),r.state.unbindTexture()}init(renderer,anisotropy){let t=new THREE2.DataTexture(null,this.w,this.h);Object.assign(t,{generateMipmaps:!0,minFilter:THREE2.LinearMipmapLinearFilter,magFilter:THREE2.LinearFilter,anisotropy,colorSpace:THREE2.SRGBColorSpace,needsUpdate:!0}),t.source.dataReady=!1,renderer.initTexture(t),this.texture=t,this.renderer=renderer,U.tNames.value=t}},NAMES=new Names,Stock=class{async load(renderer,{base=new URL("../../",new URL("./craft/stock.js",import.meta.url).href).href,px=512,print="print",anisotropy=8}={}){return renderer.phonePixels&&(px=renderer.phonePixels,print="print-s"),this.loading||=this._load(renderer,base,px,print,anisotropy)}async _load(renderer,base,px,print,anisotropy){let dir=base+"textures/craft/",[j,p]=await Promise.all([fetch(dir+"craft.json").then(r=>r.json()),fetch(dir+"print.json").then(r=>r.ok?r.json():{prints:{}})]);this.layers=j.layers,this.prints=p.prints,this.mean=p.mean||{},this.lay=Object.fromEntries(j.layers.map((l,i)=>[l.name,i]));let n=j.layers.length;j.layers.forEach((l,i)=>U.uCraft.value[i].set(l.relief,l.paint>.001?1:0,l.name==="wallPeel"?2:PLAIN.has(l.name)?1:-(RIBS[l.name]||0),l.size));let make=srgb=>{let t=new THREE2.DataArrayTexture(null,px,px,n);return Object.assign(t,{format:THREE2.RGBAFormat,type:THREE2.UnsignedByteType,minFilter:THREE2.LinearMipmapLinearFilter,magFilter:THREE2.LinearFilter,generateMipmaps:!0,anisotropy,wrapS:THREE2.RepeatWrapping,wrapT:THREE2.RepeatWrapping,colorSpace:srgb?THREE2.SRGBColorSpace:THREE2.NoColorSpace,needsUpdate:!0})},tC=make(!0),tN=make(!1),gl=renderer.getContext();for(let t of[tC,tN])renderer.initTexture(t);let decode=async file=>mapBitmap(await fetchBuffer(file,1,"blob"),{premultiplyAlpha:"none",colorSpaceConversion:"none",...px===j.px?{}:{resizeWidth:px,resizeHeight:px,resizeQuality:"high"}}),put=async(t,file,i)=>{let b=await decode(file);renderer.state.activeTexture(gl.TEXTURE0),renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,renderer.properties.get(t).__webglTexture),gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!1),gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE),gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,px,px,1,gl.RGBA,gl.UNSIGNED_BYTE,b),renderer.state.unbindTexture(),b.close()},jobs=[this._print(renderer,dir+print+".webp",anisotropy,px),this._weather(renderer,dir+"weather.webp",px>=512?1024:512,anisotropy)];j.layers.forEach((l,i)=>jobs.push(put(tC,`${dir}${l.name}-c.webp`,i),put(tN,`${dir}${l.name}-n.webp`,i))),await Promise.all(jobs);for(let t of[tC,tN])renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,renderer.properties.get(t).__webglTexture),gl.generateMipmap(gl.TEXTURE_2D_ARRAY);return renderer.state.unbindTexture(),U.tCraftC.value=tC,U.tCraftN.value=tN,squeeze(tC,"craftC"),squeeze(tN,"craftN","normal"),squeeze(U.tPrint.value,"print","print",.5),NAMES.init(renderer,anisotropy),this.ready=!0,this}async _print(renderer,file,anisotropy,px){let img;try{img=await mapBitmap(await fetchBuffer(file,1,"blob"),{premultiplyAlpha:"none",colorSpaceConversion:"none",...px===128?{resizeWidth:1024,resizeHeight:1024}:{}})}catch{img=new ImageData(new Uint8ClampedArray([200,200,200,255]),1,1)}let t=new THREE2.Texture(img);Object.assign(t,{flipY:!1,premultiplyAlpha:!1,generateMipmaps:!0,minFilter:THREE2.LinearMipmapLinearFilter,anisotropy,colorSpace:THREE2.SRGBColorSpace,needsUpdate:!0}),renderer.initTexture(letGo(t)),U.tPrint.value=t}async _weather(renderer,file,n,anisotropy){let blob=await fetchBuffer(file,1,"blob"),gl=renderer.getContext(),parts=await Promise.all([0,1,2,3].map(i=>mapBitmap(blob,(i&1)*1024,(i>>1)*1024,1024,1024,{premultiplyAlpha:"none",colorSpaceConversion:"none",...n===1024?{}:{resizeWidth:n,resizeHeight:n,resizeQuality:"medium"}}))),t=new THREE2.DataArrayTexture(null,n,n,4);Object.assign(t,{format:THREE2.RedFormat,type:THREE2.UnsignedByteType,minFilter:THREE2.LinearMipmapLinearFilter,magFilter:THREE2.LinearFilter,generateMipmaps:!0,anisotropy,wrapS:THREE2.RepeatWrapping,wrapT:THREE2.RepeatWrapping,needsUpdate:!0}),renderer.initTexture(t),renderer.state.activeTexture(gl.TEXTURE0),renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,renderer.properties.get(t).__webglTexture),gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!1),gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE),parts.forEach((b,i)=>{gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,n,n,1,gl.RED,gl.UNSIGNED_BYTE,b),b.close()}),gl.generateMipmap(gl.TEXTURE_2D_ARRAY),renderer.state.unbindTexture(),U.tWeather.value=t}tables(){return{lay:this.lay,size:this.layers.map(l=>l.size),prints:this.prints,mean:this.mean}}},STOCK=new Stock,stockUniforms=()=>({tCraftC:U.tCraftC,tWeather:U.tWeather,uCraft:U.uCraft}),tickCraft=t=>{U.uCraftTime.value=t},VERT_HEAD=`
attribute vec2 aCuv, aHome; attribute vec4 aMat, aPaint; attribute float aRim;${whole(["aMat"])}${whole(["aHome"],65535)}${whole(["aRim"],127)}uniform highp sampler2D tHome; uniform vec3 uViewPos; uniform vec4 uReach, uNight;   // shown from x to y (m), going out over the last z m; w: coming in over so many m (the band in which the finer version goes out); below 0: corner by corner (wide pieces with many houses)
varying vec2 vCuv; varying vec4 vCpaint, vCm; varying vec3 vCp, vCn; varying float vCfade, vCrim;      // (vCp, vCn: place and normal the dirt goes by)
${WIND_GLSL}
vec4 craftHome() { int i = int(aHome.x + 0.5); return texelFetch(tHome, ivec2(i & 127, i >> 7), 0); }
// cloth and leaves: hang still at the fixed edge (sway 0), swing and flutter at the loose one
vec3 craftSway(vec3 p, vec3 w) {
  float s = aMat.z / 255.0; if (s < 0.0255) return p;      // (1 .. 6: craft/mesh.js, NIGHT)
  float g = windGust(w.xz), t = uWind.w, k = w.x * 1.7 + w.z * 1.3 + w.y * 0.8;
  float a = g * (0.55 + 0.45 * sin(t * 1.9 + k)) + 0.35 * g * sin(t * 6.3 + k * 3.1);
  return p + vec3(uWind.x, -0.12 * abs(a), uWind.y) * (a * s * 0.30);
}`,VERT_BODY=`
  vec3 transformed = position, craftP = aPaint.rgb;
  #ifdef CRAFT_MOVING                                     // boats, vehicles, things drawn many times: no home, dirt sticks to the thing
    #ifdef USE_INSTANCING
      vec3 craftW = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz, craftO = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    #else
      vec3 craftW = (modelMatrix * vec4(position, 1.0)).xyz, craftO = modelMatrix[3].xyz;
    #endif
    #ifdef USE_INSTANCING
      vec3 craftNw = mat3(modelMatrix) * mat3(instanceMatrix) * normal;
    #else
      vec3 craftNw = mat3(modelMatrix) * normal;
    #endif
    #ifdef USE_INSTANCING_COLOR
      if (craftP.r > 0.99 && craftP.g < 0.01 && craftP.b > 0.99) craftP = instanceColor.rgb;      // pure magenta = the colour of this one
    #endif
    vec4 home = vec4(craftO, 1.0); vCp = position; vCn = normal;
  #else
    vec3 craftW = (modelMatrix * vec4(position, 1.0)).xyz; vec4 home = craftHome(); vec3 craftNw = mat3(modelMatrix) * normal; vCn = craftNw; vCp = craftW - home.xyz + fract(vec3(0.618, 0.414, 0.732) * aHome.x) * vec3(8.0, 3.2, 8.0);      // (every house has dirt of its own)
  #endif
  float craftS = aMat.x; bool craftOne = craftS > 127.5; if (craftOne) craftS -= 128.0;
  transformed = craftSway(transformed, craftW);
  float homeD = max(distance(uViewPos, home.xyz) - max(mod(home.w, 100.0) - 1.0, 0.0), 0.0);
  bool finer = uReach.x > 0.0 && uReach.w > 0.0 && home.w > 99.0;                          // (a finer version takes over near by)
  float craftIn = finer ? clamp(1.0 - (uReach.x - homeD) / uReach.w, 0.0, 1.0) : 1.0;
  vCfade = craftIn < 1.0 ? -craftIn : clamp((uReach.y - homeD) / uReach.z, 0.0, 1.0);      // (negative: coming in where the finer one goes out)
  // At street level an awning or sign may exist in only one version. Switch the whole object at the middle of the band.
  if ((craftIn < 1.0 ? uReach.x - uReach.w : uReach.y - uReach.z) < 50.0) vCfade = floor(vCfade + 0.5);      // 40 m to the front, plus the inset of the home radius
  if (home.w < 0.5 || vCfade == 0.0) transformed = vec3(0.0, -1e6, 0.0);
  if (uReach.w < 0.0 && home.w > 99.0) vCfade = -clamp(1.0 + (uReach.x - distance(uViewPos, craftW)) / uReach.w, 1e-4, 1.0);      // (wide pieces make room corner by corner)
  #ifndef CRAFT_SHADOW
    if (craftOne && dot(craftNw, cameraPosition - craftW) < 0.0) transformed = vec3(0.0, -1e6, 0.0);      // the far side of a wall: all its corners agree
  #endif
  vCrim = (aRim + 128.0) * 0.06; vCuv = aCuv; vCpaint = vec4(pow(craftP, vec3(2.2)), aPaint.a); vCm = vec4(craftS, aMat.y / 255.0, aMat.w / 255.0, aHome.y * 0.1);
  #ifndef CRAFT_SHADOW
  if (uNight.x <= 0.0 && aMat.z > 4.5 && aMat.z < 6.5) { if (aMat.z < 5.5) transformed = vec3(0.0, -1e6, 0.0); else vCm.z = 0.0; }
  if (uNight.x > 0.0 && vCm.z >= 0.0) {                      // lamps are on (craft/mesh.js: NIGHT)
    float g = vCm.z, q = aMat.z, on = uNight.x, day = max(uNight.y * uNight.y * uNight.y, 0.03);
    #ifdef CRAFT_MOVING
      float who = fract(dot(floor(craftO.xz * 2.0), vec2(0.7548777, 0.5698403)));
    #else
      float who = fract(aHome.x * 0.6180340);                // (render/lamps.js throws the same dice)
    #endif
    if (craftS > 64.5 && craftS < 65.5) g = q > 2.5 && q < 3.5 ? -1.0 : q > 3.5 && q < 4.5 ? 1.0 : 0.0;      // a window: 1 of an open shop, -1 nobody is there
    else if (q > 0.5 && q < 1.5) g = mix(g, 3.0, on);
    else if (q > 1.5 && q < 2.5) g = who < 0.45 ? mix(g, 2.4, on) : g * day;
    else if (q > 2.5 && q < 3.5) g *= day;
    else if (q > 3.5 && q < 4.5) g = who < 0.62 ? 0.65 * on : 0.0;
    else if (q > 4.5 && q < 5.5) g = 3.0 * on;
    else if (q > 5.5 && q < 6.5) g *= 2.5 * on;              // a room in the light of its lamps, dark by day (written four times as strong: finer steps)
    else if (g > 0.27) g *= 1.0 + 0.8 * on;
    #ifdef CRAFT_MOVING
      else g *= day;                                         // (lamps of parked vehicles, number plates: craft/vehicle-kit.js)
    #else
      else g *= 1.0 + 9.0 * on;                              // ... whose lamps burn by day too
    #endif
    vCm.z = g;
  }
  #endif`,FRAG_HEAD=`${NOISE_GLSL}${AROUND_GLSL}
precision highp sampler2DArray;
uniform sampler2DArray tCraftC, tCraftN, tWeather; uniform sampler2D tPrint, tNames; uniform vec4 uCraft[${MAX}];
varying vec2 vCuv; varying vec4 vCpaint, vCm; varying vec3 vCp, vCn; varying float vCfade, vCrim;
float craftRough, craftGlow; vec3 craftN, craftRoom, craftLit; uniform float uCraftTime;
#define RAIN_OPEN smoothstep(0.30, 0.75, vCpaint.a)      // (corners and rooms where no rain gets)
uniform float uMulti;
// how much of a pixel a cut-out covers: sharp edge close up; far away, where strokes are thinner than a pixel, their share of it
float cutC(float a, vec2 x, vec2 y, vec2 size) { x *= size; y *= size; float m = 0.5 * log2(max(max(dot(x, x), dot(y, y)), 1e-6)); return mix(clamp((a - 0.5) / max(fwidth(a), 0.06) + 0.5, 0.0, 1.0), min(a * (1.0 + 0.12 * max(m, 0.0)), 1.0), clamp(m * 0.8, 0.0, 1.0)); }
float ditherC(vec2 p) { return fract(52.9829189 * fract(dot(floor(p), vec2(0.06711056, 0.00583715)))); }
// a room behind a window: uv = place on the room's front (0..1), q = direction into the room in the same measure (z into it). lit: the light of its lamps by night
// (1: an open shop; else by chance: white tubes, warm bulbs, a television, nobody there)
vec3 roomBehind(vec2 uv, vec3 q, float seed, float curtain, float shop, out vec3 lit) {
  vec3 o = vec3(uv, 0.0), d = q + vec3(1e-5);
  vec3 far = (step(0.0, d) - o) / d;                       // walls at 0 and 1, back wall at z = 1
  float t = min(min(far.x, far.y), far.z);
  vec3 p = o + d * t;
  float h1 = dice(vec2(seed * 61.0, 1.0)), h2 = dice(vec2(seed * 61.0, 9.0)), h3 = dice(vec2(seed * 61.0, 5.0));
  vec3 wall = mix(vec3(0.62, 0.60, 0.52), h1 < 0.33 ? vec3(0.42, 0.56, 0.52) : h1 < 0.66 ? vec3(0.62, 0.56, 0.40) : vec3(0.44, 0.50, 0.58), 0.6 * h2);
  vec3 c = wall;
  if (t == far.y) c = d.y > 0.0 ? vec3(0.62) : vec3(0.30, 0.22, 0.15);
  else if (t == far.z) {                                   // back wall: a door, a cupboard or a picture
    float door = step(abs(p.x - 0.2 - 0.5 * h2), 0.13) * step(p.y, 0.72);
    c = mix(c, h3 < 0.5 ? vec3(0.20, 0.11, 0.06) : vec3(0.05, 0.05, 0.05), door);
    c = mix(c, vec3(0.45, 0.28, 0.12) * (0.4 + h1), step(abs(p.x - 0.75 + 0.3 * h1), 0.09) * step(abs(p.y - 0.62), 0.09));
  } else c *= 0.8;
  vec3 lamp = vec3(0.0);
  if (uNight.x > 0.0 && shop > -0.5) {
    float h4 = dice(vec2(seed * 61.0, 13.0)), h5 = dice(vec2(seed * 61.0, 17.0));
    lamp = shop > 0.5 ? vec3(1.0, 0.97, 0.90) : h4 > 0.52 ? vec3(0.0) : h5 < 0.60 ? vec3(0.52, 0.56, 0.58) : h5 < 0.88 ? vec3(0.50, 0.33, 0.17)
      : vec3(0.10, 0.14, 0.24) * (0.45 + 0.55 * dice(vec2(floor(uCraftTime * 2.6 + seed * 7.0), seed * 61.0)));
    lit = c * lamp * (0.30 + 1.15 * exp(-2.4 * length((p - vec3(0.5, 1.0, 0.45)) * vec3(1.0, 0.75, 0.9))));
  } else lit = vec3(0.0);
  c *= 0.10 + 0.55 * exp(-3.0 * p.z) + 0.10 * p.y;         // daylight falls off into the room
  vec2 g = uv;                                             // curtains just behind the pane
  float open = curtain, side = abs(g.x - 0.5) * 2.0;
  if (side > open) {
    float f = 0.5 + 0.5 * sin(g.x * 160.0 + 2.0 * sin(g.x * 31.0 + seed));
    vec3 cc = h2 < 0.25 ? vec3(0.55, 0.50, 0.40) : h2 < 0.5 ? vec3(0.42, 0.18, 0.12) : h2 < 0.75 ? vec3(0.20, 0.30, 0.42) : vec3(0.60, 0.60, 0.56);
    c = cc * (0.35 + 0.35 * f); lit = cc * lamp * (0.30 + 0.45 * f) * (0.75 + 0.5 * uv.y);      // (they glow in the light behind)
  }
  return c;
}`,FRAG_COLOR=`
  { float fd = ditherC(gl_FragCoord.xy); if (vCfade < 0.0 ? fd < 1.0 + vCfade : fd > vCfade) discard; }
  int craftL = int(vCm.x + 0.5);
  vec2 cuv = vec2(vCuv.x, -vCuv.y), cdx = dFdx(cuv), cdy = dFdy(cuv);
  vec3 craftWN = normalize(gl_FrontFacing ? vCn : -vCn);
  craftN = vec3(0.0, 0.0, 1.0); craftRough = 0.8; craftGlow = vCm.z; craftRoom = craftLit = vec3(0.0);
  vec3 cc = vCpaint.rgb; float cWear = vCm.y, cover = 1.0;
  float up = craftWN.y; vec2 along = normalize(vec2(-craftWN.z, craftWN.x) + 1e-5);
  vec2 wp = abs(up) > 0.7 ? vCp.xz : vec2(dot(vCp.xz, along), vCp.y), wx = dFdx(wp), wy = dFdy(wp);      // place on the surface in metres
  if (craftL < ${PRINT}) {
    vec4 k = uCraft[craftL]; float sheet = 0.5;
    #ifndef CRAFT_LITE
    if (k.z < -0.5) {                                        // corrugated: every sheet is another part of the picture, moved by whole waves
      vec4 r = texelFetch(uNoise4, ivec2(floor(vec2(cuv.x * -k.z / floor(0.95 * -k.z / k.w + 0.5), cuv.y * k.w / 2.4))) & 255, 0);
      cuv += vec2(floor(r.x * 31.0) / -k.z, r.w); sheet = r.y;
    }
    #endif
    vec4 t = textureGrad(tCraftC, vec3(cuv, float(craftL)), cdx, cdy);
    #ifdef CRAFT_LITE
      vec4 n = vec4(0.5, 0.5, 0.75, 1.0);
    #else
      vec4 n = textureGrad(tCraftN, vec3(cuv, float(craftL)), cdx, cdy);
    #endif
    #ifndef CRAFT_LITE
    if (k.z > 0.5) {
      // other places of the picture side by side, so that it doesn't repeat
      float a = 9.0 * pnoise(wp * 0.31 + 3.7) + 0.6 * pnoise(wp * 1.9), i = floor(a), m = smoothstep(0.25, 0.75, a - i);
      vec2 lay = k.z > 1.5 ? float(craftL) * (1.0 - step(0.5, mod(vec2(i, i + 1.0), 3.0))) : vec2(float(craftL));      // (paint peels in a few places, not everywhere: layer 0 = plain wall)
      vec3 c1 = vec3(cuv + fract(vec2(0.618, 0.755) * i), lay.x), c2 = vec3(cuv + fract(vec2(0.618, 0.755) * (i + 1.0)), lay.y);
      t = mix(textureGrad(tCraftC, c1, cdx, cdy), textureGrad(tCraftC, c2, cdx, cdy), m); n = mix(textureGrad(tCraftN, c1, cdx, cdy), textureGrad(tCraftN, c2, cdx, cdy), m);
    }
    #endif
    cc = k.y > 0.5 ? mix(t.rgb, t.rgb * vCpaint.rgb * 2.7778, t.a) : t.rgb * vCpaint.rgb; if (k.z < -0.5) cc *= 0.88 + 0.24 * sheet;
    craftN = vec3((n.xy * 2.0 - 1.0) * k.x, 1.0); craftN.z = sqrt(max(0.05, 1.0 - min(0.95, dot(craftN.xy, craftN.xy))));
    craftRough = n.b;
  } else if (craftL == ${PRINT} || craftL == ${LEAF}) {
    vec2 px = dFdx(vCuv), py = dFdy(vCuv); vec4 t = textureGrad(tPrint, vCuv, px, py); cover = cutC(t.a, px, py, vec2(textureSize(tPrint, 0))); if (cover < (uMulti > 0.5 ? 0.12 : 0.42)) discard;
    cc = t.rgb * vCpaint.rgb; craftRough = craftL == ${LEAF} ? 0.88 : mix(0.42, 0.88, smoothstep(0.15, 0.20, cWear));      // (worn things from the print sheet are dull: the loose leaves of thatched roofs)
  } else if (craftL == ${NAME}) {
    vec2 px = dFdx(vCuv), py = dFdy(vCuv); vec4 t = textureGrad(tNames, vCuv, px, py); cover = cutC(t.a, px, py, vec2(textureSize(tNames, 0))); if (cover < (uMulti > 0.5 ? 0.12 : 0.42)) discard;
    cc = t.rgb * vCpaint.rgb; craftRough = 0.45;
  } else if (craftL == ${WINDOW}) {
    if (!gl_FrontFacing) discard;                          // from inside the house: nothing there, one looks out
    vec3 T = dFdx(-vViewPosition), B = dFdy(-vViewPosition); vec2 a = dFdx(vCuv), b = dFdy(vCuv);
    float dt = a.x * b.y - a.y * b.x;                      // one unit of u and of v as directions in space
    vec3 eu = (T * b.y - B * a.y) / dt, ev = (B * a.x - T * b.x) / dt, en = normalize(cross(eu, ev)), eye = normalize(-vViewPosition);
    if (dot(en, eye) < 0.0) en = -en;
    vec3 q = vec3(dot(eye, eu) / dot(eu, eu), dot(eye, ev) / dot(ev, ev), abs(dot(eye, en)) / (1.25 * length(eu)));
    vec3 pane = mix(vec3(1.0), vCpaint.rgb * 1.6, 0.75);
    if (abs(dt) > 1e-12) { craftRoom = roomBehind(vCuv - floor(vCuv), q, vCpaint.a * 255.0 + floor(vCuv.x) * 7.0, cWear, craftGlow, craftLit) * pane; craftLit *= pane; }
    cc = vCpaint.rgb * 0.05; craftRough = 0.07; cWear = 0.0; craftGlow = 0.0;
  } else {
    float w = fwidth(vCuv.x), f = abs(fract(vCuv.x) - 0.5) * 2.0;      // bars: u counts them, their share of the width in wear
    float bar = clamp((cWear - f) / max(2.0 * w, 1e-4) + 0.5, 0.0, 1.0); bar = mix(bar, cWear, smoothstep(0.35, 0.9, w));
    float bd = ditherC(gl_FragCoord.xy + 17.0); if (uMulti > 0.5) { cover = bar + (bd - 0.5) * 0.24 * step(bar, 0.99); if (cover < 0.12) discard; } else if (bar < 0.5 && bd > bar) discard;
    craftRough = 0.45; cWear = 0.15;
  }
  if (cWear > 0.02) {                                      // what sun, rain and mould have done
    float side = 1.0 - smoothstep(0.35, 0.8, abs(up)), open = up < -0.5 ? 0.25 : smoothstep(0.30, 0.90, vCpaint.a), w = cWear;      // (little where no rain gets)
    vec2 q = wp / 8.0, qx = wx / 8.0, qy = wy / 8.0;
    float tone = textureGrad(tWeather, vec3(q, 3.0), qx, qy).r - 0.5, run = 0.0, foot = 0.0;
    #ifdef CRAFT_LITE
      float spots = 0.12;
    #else
      float spots = textureGrad(tWeather, vec3(wp / 3.2, 1.0), wx / 3.2, wy / 3.2).r;
    #endif
    if (side > 0.01) {
      if (vCrim < 4.0) run = textureGrad(tWeather, vec3(q.x, clamp(vCrim * 0.25, 0.003, 0.997), 0.0), vec2(qx.x, wx.y * 0.25), vec2(qy.x, wy.y * 0.25)).r;
      if (vCm.w < 1.2) foot = textureGrad(tWeather, vec3(q.x, clamp(1.0 - vCm.w / 1.2, 0.003, 0.997), 2.0), vec2(qx.x, wx.y / 1.2), vec2(qy.x, wy.y / 1.2)).r;
    }
    float kr = side * open * run * smoothstep(0.03, 0.70, w);                 // algae running down from the edge above
    float damp = 1.0 - smoothstep(-0.17, 0.02, tone);
    float kv = open * smoothstep(0.58, 1.18, w * 0.85 + spots * (0.20 + 0.75 * damp) * (0.55 + 0.45 * w) + 0.16 * damp + 0.30 * w * exp(-vCrim * 1.6));      // colonies where it stays damp
    float k = 1.0 - (1.0 - 0.92 * kr) * (1.0 - 0.72 * kv);
    cc *= mix(vec3(1.0), mix(vec3(0.44, 0.43, 0.37), vec3(0.19, 0.195, 0.17), k), k);
    cc *= 1.0 + tone * (0.18 + 0.42 * w) * (0.5 + 0.5 * vCpaint.a);           // faded, patched and dusty, unevenly
    cc = mix(cc, cc * vec3(0.52, 0.45, 0.36) + vec3(0.016, 0.012, 0.007), foot * side * clamp(0.22 + 0.95 * w, 0.0, 0.92));      // splashes and damp at the foot
    craftRough = mix(craftRough, 0.92, 0.5 * k);
  }
  diffuseColor = vec4(cc, uMulti > 0.5 ? min(cover, 1.0) : 1.0);`,FRAG_NORMAL=`
  #ifndef CRAFT_LITE
  if (craftL < ${PRINT}) {
    vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vCuv), s1 = dFdy(vCuv);
    vec3 a = cross(q1, normal), b = cross(normal, q0), T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y;
    float det = max(dot(T, T), dot(B, B)), s = det == 0.0 ? 0.0 : inversesqrt(det);
    normal = normalize(T * (craftN.x * s) + B * (craftN.y * s) + normal * craftN.z);
  }
  #endif
  #if NUM_DIR_LIGHTS > 0
  if (craftL == ${LEAF}) normal = normalize(normal * 0.55 + directionalLights[0].direction * 0.6 + (viewMatrix * vec4(0.0, 0.35, 0.0, 0.0)).xyz);
  #endif`,FRAG_AO=`
  if (craftL != ${WINDOW}) {
    float cao = vCpaint.a; cao *= mix(1.0, smoothstep(0.0, 1.0, cao), 0.85 * uWeather.x);      // (under a grey sky no sunlit street throws light back under the awnings)
    #if NUM_DIR_LIGHTS > 0       // sunlit ground throws its light up at undersides and shaded walls
      vec3 upC = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
      reflectedLight.indirectDiffuse += material.diffuseColor * RECIPROCAL_PI * directionalLights[0].color * (max(dot(directionalLights[0].direction, upC), 0.0) * (0.5 - 0.5 * dot(normal, upC)) * 0.42) * vec3(0.30, 0.26, 0.20);
    #endif
    reflectedLight.indirectDiffuse *= cao; reflectedLight.indirectSpecular *= mix(cao * cao, 1.0, 0.1);
    if (uNight.x > 0.0) { float lit = mix(1.0, smoothstep(0.12, 0.40, vCpaint.a), min(craftGlow * 60.0, 1.0) * uNight.x); reflectedLight.directDiffuse *= lit; reflectedLight.directSpecular *= lit; }      // (a room with a lamp in it: no moonlight through the joints of its walls)
  }`;function patch(sh,extra){Object.assign(sh.uniforms,U,extra,{uViewPos:GLOBALS.uViewPos,uMulti:GLOBALS.uMulti,uNight:GLOBALS.uNight,uWind:WIND.uniform,...sheenUniforms()}),sh.vertexShader=sh.vertexShader.replace("#include <common>",`#include <common>
`+VERT_HEAD).replace("#include <begin_vertex>",VERT_BODY)}function craftMaterial({reach=[0,1e5,1],glass=!1,moving=!1,lite=!1}={}){let extra={uReach:{value:new THREE2.Vector4(reach[0],reach[1],Math.max(reach[2],.01),reach[3]<0?reach[3]:Math.max(reach[3]??reach[2],.01))}},m=new THREE2.MeshStandardMaterial({roughness:.8,metalness:0,side:THREE2.DoubleSide,...glass?{transparent:!0,depthWrite:!1,opacity:.22}:{alphaToCoverage:!0}});m.userData.reach=extra.uReach.value,glass||(m.onBeforeRender=(renderer,scene,camera,geometry,object)=>{let v=geometry.userData.vents;v&&VENTS.take&&VENTS.take(object,v,camera)}),!lite&&!glass&&(m.defines={...m.defines,RAIN_COVER:"1.0"}),moving&&(m.defines={...m.defines,CRAFT_MOVING:1}),lite&&(m.defines={...m.defines,CRAFT_LITE:1}),m.onBeforeCompile=sh=>{patch(sh,extra),sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
`+FRAG_HEAD).replace("#include <color_fragment>",FRAG_COLOR+(glass?"craftRough = 0.05; diffuseColor.a = mix(0.10, 0.80, pow(1.0 - abs(dot(normalize(vViewPosition), normalize(vNormal))), 4.0));":"")).replace("#include <roughnessmap_fragment>","float roughnessFactor = craftRough;").replace("#include <normal_fragment_maps>",FRAG_NORMAL).replace("#include <emissivemap_fragment>",`totalEmissiveRadiance += cc * craftGlow * 3.0 + craftLit * (1.5 * uNight.x);
        #if NUM_HEMI_LIGHTS > 0
          totalEmissiveRadiance += craftRoom * dot(hemisphereLights[0].skyColor, vec3(0.62));      // (as light as the sky outside lets it be)
        #endif`).replace("#include <lights_physical_fragment>",COATS(WINDOW)).replace("#include <lights_fragment_maps>","#include <lights_fragment_maps>"+SHINE("vCm.w",moving?"1.0":"0.0",glass)).replace("#include <opaque_fragment>",glass?PANE:`#include <opaque_fragment>
      if (uNight.x > 0.0 && uMulti > 0.5 && gl_FragColor.a > 0.995) gl_FragColor.a = 1.02 + 0.18 * (1.0 - smoothstep(0.12, 0.5, craftRough));      // (by night: how smooth it is, for the lamps that mirror themselves in it, render/lamps.js; not in the water's picture)`).replace("#include <aomap_fragment>",FRAG_AO),patchCloudShadow(sh,cloudUniforms())},m.customProgramCacheKey=()=>"cuulong-craft-12"+(glass?"g":"")+(moving?"m":"")+(lite?"l":"");let d=new THREE2.MeshDepthMaterial({depthPacking:THREE2.RGBADepthPacking,side:THREE2.DoubleSide});return d.defines={...d.defines,CRAFT_SHADOW:1,...moving?{CRAFT_MOVING:1}:{}},d.onBeforeCompile=sh=>{patch(sh,extra),sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
      varying vec2 vCuv; varying vec4 vCpaint, vCm; varying vec3 vCp, vCn; varying float vCfade; uniform sampler2D tPrint;`).replace("#include <map_fragment>",`int craftL = int(vCm.x + 0.5);
        if (craftL == ${NAME} || (craftL == ${BARS} && abs(fract(vCuv.x) - 0.5) * 2.0 > vCm.y)) discard;
        if ((craftL == ${LEAF} || craftL == ${PRINT}) && texture2D(tPrint, vCuv).a < 0.5) discard;`)},d.customProgramCacheKey=()=>"cuulong-craft-depth-6"+(moving?"m":""),m.userData.depthMaterial=d,m}var VENTS={take:null,far:new Map};function paneLines({pos,idx}){let out=[],last="";for(let i=0;i<idx.length;i+=3){let l=.2,a=-1,b=0;for(let k=0;k<3;k++){let p=idx[i+k]*3,q=idx[i+(k+1)%3]*3,d=Math.hypot(pos[p]-pos[q],pos[p+2]-pos[q+2]);d>l&&(l=d,a=p,b=q)}if(a<0)continue;let c=[0,1,2].map(k=>idx[i+k]*3).find(p=>p!==a&&p!==b),y=[pos[a+1],pos[b+1],pos[c+1]],lo=Math.min(...y),hi=Math.max(...y);if(hi-lo<.5||Math.abs((pos[b]-pos[a])*(pos[c+2]-pos[a+2])-(pos[b+2]-pos[a+2])*(pos[c]-pos[a]))>.02*l)continue;let key=[pos[a]+pos[b],pos[a+2]+pos[b+2],lo,hi].map(v=>v.toFixed(2)).join();key!==last&&out.push(pos[a],pos[a+2],pos[b],pos[b+2],lo,hi),last=key}return out}function craftGeometry(b,keep=!0){let g=new THREE2.BufferGeometry;g.setAttribute("position",new THREE2.BufferAttribute(b.pos,3));let n4=new THREE2.InterleavedBuffer(b.nrm,4);return g.setAttribute("normal",new THREE2.InterleavedBufferAttribute(n4,4,0,!0)),g.setAttribute("aRim",new THREE2.InterleavedBufferAttribute(n4,1,3,!0)),g.setAttribute("aCuv",new THREE2.BufferAttribute(b.uv,2)),g.setAttribute("aMat",new THREE2.BufferAttribute(b.mat,4,!0)),g.setAttribute("aPaint",new THREE2.BufferAttribute(b.col,4,!0)),g.setAttribute("aHome",new THREE2.BufferAttribute(b.home,2,!0)),g.setIndex(new THREE2.BufferAttribute(b.idx,1)),charge(g,b.pos.byteLength+b.nrm.byteLength+b.uv.byteLength+b.mat.byteLength+b.col.byteLength+b.home.byteLength+b.idx.byteLength),b.vents&&(g.userData.vents=b.vents),b.lamps&&(g.userData.lamps=b.lamps),b.sphere?g.boundingSphere=new THREE2.Sphere(new THREE2.Vector3(...b.sphere),b.sphere[3]):g.computeBoundingSphere(),keep||(staticShape(g,"craft",!0),g.dispose=function(){THREE2.BufferGeometry.prototype.dispose.call(this),this.attributes={},this.index=null,this.setDrawRange(0,0)}),g}export{shapes,charge,remember,forget,retire,trimShapes,lookAround,HOMES,NAMES,STOCK,stockUniforms,tickCraft,craftMaterial,VENTS,paneLines,craftGeometry};
