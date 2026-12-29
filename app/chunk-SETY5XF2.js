import"./quick.js";
import{SHINE_GLSL,WAVES,WAVE_GLSL}from"./chunk-P6TMSDWK.js";import{DEPTH}from"./chunk-3XW6I7GB.js";import{SKY_GLSL,cloudUniforms,patchCloudShadow,skyUniforms}from"./chunk-BWZVZWCJ.js";import{GLOBALS,NOISE4,NOISE_GLSL}from"./chunk-5VY42IJS.js";import{squeeze}from"./chunk-64CBDHGD.js";import{fetchBuffer,letGo,loadImageBitmapTexture,queueCpuJob,queueTextureUploads,readContext}from"./chunk-S7NQCGDA.js";import{patient}from"./chunk-TZ6EWNKH.js";import{FIELD}from"./chunk-3NPSH2MT.js";import*as THREE from"three";var LAYERS=[["brown_mud",2],["mud_cracked_dry_03",2],["grass_ground",3],["dirt",3.5],["tiger_rock",6],["young-rice",2,"brown_mud"],["yard",2.8,,!0],["screed",3.2,,!0],["leaves",1.7],["stones",3.6],["rockface",7],["canopy",72],["village",150]],SIZE=512;function placeholder(){let t=new THREE.DataArrayTexture(new Uint8Array([128,128,255,255]),1,1,1);return t.needsUpdate=!0,t}var GROUND={uGround:{value:placeholder()},uGroundN:{value:placeholder()},uGroundMean:{value:LAYERS.map(()=>new THREE.Vector3(.2,.2,.2))},uGroundTile:{value:LAYERS.map(l=>l[1])},uGroundOn:{value:0},uRockOn:{value:0}},scratchCtx=null;function getScratchCtx(){return scratchCtx||=readContext(SIZE,SIZE)}async function decodeBitmap(url){return createImageBitmap(await fetchBuffer(url,1,"blob"))}function bitmapPixels(img){let ctx=getScratchCtx();return ctx.drawImage(img,0,0,SIZE,SIZE),img.close?.(),ctx.getImageData(0,0,SIZE,SIZE).data}function even(px,N2=16){let B=SIZE/N2,low=new Float32Array(N2*N2*3),mean=[0,0,0],at=new Uint8Array(SIZE*2),f=new Float32Array(SIZE);for(let i=0;i<SIZE;i++){let u=(i+.5)/B-.5+N2,k=Math.floor(u);at[i*2]=k%N2,at[i*2+1]=(k+1)%N2,f[i]=u-k}for(let y=0,p=0;y<SIZE;y++)for(let x=0;x<SIZE;x++,p+=4){let k=(Math.floor(y/B)*N2+Math.floor(x/B))*3;for(let c=0;c<3;c++)low[k+c]+=px[p+c]/(B*B),mean[c]+=px[p+c]/(SIZE*SIZE)}for(let y=0,p=0;y<SIZE;y++){let a=at[y*2]*N2,b=at[y*2+1]*N2,v=f[y];for(let x=0;x<SIZE;x++,p+=4){let i=at[x*2],j=at[x*2+1],u=f[x];for(let c=0;c<3;c++){let m=(low[(a+i)*3+c]*(1-u)+low[(a+j)*3+c]*u)*(1-v)+(low[(b+i)*3+c]*(1-u)+low[(b+j)*3+c]*u)*v;px[p+c]=Math.min(255,px[p+c]*mean[c]/Math.max(m,1))}}}return px}function arrayTexture(data,srgb,anisotropy){let t=new THREE.DataArrayTexture(data,SIZE,SIZE,data.length/(SIZE*SIZE*4));return t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace,t.wrapS=t.wrapT=THREE.RepeatWrapping,t.minFilter=THREE.LinearMipmapLinearFilter,t.magFilter=THREE.LinearFilter,t.generateMipmaps=!0,t.anisotropy=anisotropy,t.needsUpdate=!0,letGo(t)}async function loadGround({base="textures/ground/",anisotropy=4,only=null}={}){let layer=SIZE*SIZE*4,list=LAYERS.map((l,i)=>[l,i]).filter(([l])=>!only||l[0]===only),col=new Uint8Array(layer*list.length),nrm=new Uint8Array(layer*list.length);await Promise.all(list.map(async([[id,,nid,blotched],i],at)=>{let[cImg,nImg]=await Promise.all([decodeBitmap(`${base}${id}-color.webp`),decodeBitmap(`${base}${nid||id}-normal.webp`)]);await queueCpuJob(()=>{let c=blotched?even(bitmapPixels(cImg)):bitmapPixels(cImg);col.set(c,at*layer);let m=GROUND.uGroundMean.value[i].set(0,0,0),k=0;for(let p=0;p<c.length;p+=148,k++)m.x+=(c[p]/255)**2.2,m.y+=(c[p+1]/255)**2.2,m.z+=(c[p+2]/255)**2.2;m.multiplyScalar(1/k)},1),await queueCpuJob(()=>{nrm.set(bitmapPixels(nImg),at*layer)},1)}));let texCol=arrayTexture(col,!0,anisotropy),texNrm=arrayTexture(nrm,!1,anisotropy);texCol.userData.deferWhileFlying=!0,texNrm.userData.deferWhileFlying=!0,await queueTextureUploads([texCol,texNrm],1),squeeze(texCol,"groundC"),squeeze(texNrm,"groundN","normal"),GROUND.uGround.value=texCol,GROUND.uGroundN.value=texNrm,GROUND.uRockOn.value=1,only||(GROUND.uGroundOn.value=1)}import*as THREE2 from"three";var LON0=105.17535,LAT0=10.57011,MLON=109400,MLAT=110568,MAP_GLSL=`${NOISE_GLSL}
uniform sampler2D uSheet;
uniform vec4 uSheetBox;      // x0, y0 (south-west, scene m), width, height
uniform sampler2D uProvince;
uniform vec4 uProvBox;
uniform float uMapMode;      // 0 near the ground .. 1 seen from high up
float mtNoise(vec2 p) { return pnoise(p); }
float mtFbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * mtNoise(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }
// one octave that fades out before it shimmers (px = metres per screen pixel)
float mtOct(vec2 p, float m, float px) { return (mtNoise(p / m) - 0.5) * (1.0 - smoothstep(0.25, 0.5, px / m)); }
// aged paper: warm cream, slow stains, foxing spots, fibres close up
vec3 mtPaper(vec2 P, float px) {
  vec3 c = vec3(0.80, 0.70, 0.50);
  c *= 0.92 + 0.14 * mtFbm(P / 21000.0);
  c *= 1.0 - 0.10 * smoothstep(0.66, 0.86, mtFbm(P / 4300.0 + 3.1));
  c *= 1.0 - 0.14 * smoothstep(0.78, 0.9, mtNoise(P / 700.0 + 7.7)) * (1.0 - smoothstep(60.0, 160.0, px));
  c *= 1.0 + 0.09 * mtOct(P, 900.0, px) + 0.07 * mtOct(P * vec2(1.0, 3.0), 160.0, px) + 0.05 * mtOct(P, 40.0, px);
  return c;
}
vec3 oldMap(vec2 P, float px) {
  vec3 c = mtPaper(P, px);
  vec2 uv = (P - uSheetBox.xy) / uSheetBox.zw;
  vec2 e = min(uv, 1.0 - uv) * uSheetBox.zw;          // metres inside the sheet edge (negative outside)
  float inSheet = step(0.0, min(e.x, e.y));
  if (inSheet > 0.5) {
    c *= texture2D(uSheet, uv).rgb;
    // graticule every 15', fine ink (the sheet carries the degree scale on its neat line)
    vec2 ll = vec2(${LON0} + P.x / ${MLON}.0, ${LAT0} + P.y / ${MLAT}.0);
    vec2 g = abs(fract(ll * 4.0 + 0.5) - 0.5) * vec2(${MLON}.0, ${MLAT}.0) / 4.0;
    float w = max(px * 0.8, 70.0);
    c *= 1.0 - 0.32 * (1.0 - smoothstep(w * 0.5, w, min(g.x, g.y)));
  } else {
    // the desk under the sheet: older, browner paper, the sheet's soft shadow along its edge
    float o = -min(e.x, e.y);
    c *= vec3(0.80, 0.72, 0.62) * (1.0 - 0.32 * exp(-o / 2600.0));
    c *= 1.0 - 0.35 * smoothstep(250000.0, 700000.0, length(P));
  }
  return c;
}
float mtOutside(vec2 P) { return 1.0 - smoothstep(0.3, 0.7, texture2D(uProvince, (P - uProvBox.xy) / uProvBox.zw).r); }
`,dot=()=>{let t=new THREE2.DataTexture(new Uint8Array([255,255,255,255]),1,1);return t.needsUpdate=!0,t},MAP_UNIFORMS={uSheet:{value:dot()},uSheetBox:{value:new THREE2.Vector4(-15e4,-15e4,3e5,3e5)},uProvince:{value:dot()},uProvBox:{value:new THREE2.Vector4(-52050,-49815,104100,99630)},uMapMode:{value:0}};function shrinkSheet(t,divisor,smooth=!0){let c=document.createElement("canvas");c.width=t.image.width/divisor,c.height=t.image.height/divisor;let ctx=c.getContext("2d");ctx&&(ctx.imageSmoothingEnabled=smooth,ctx.drawImage(t.image,0,0,c.width,c.height),t.image=c)}var MapTable=class{constructor({anisotropy=8,shrink=1}={}){this.uniforms=MAP_UNIFORMS;let loader=new THREE2.TextureLoader;fetch("ui/map/sheet.json").then(r=>r.json()).then(j=>{this.uniforms.uSheetBox.value.set(...j.sheet),this.uniforms.uProvBox.value.set(...j.province)}).catch(()=>{}),this.ready=loadImageBitmapTexture(shrink===4?"textures/phone_sheet.webp":"ui/map/sheet.webp",{anisotropy,side:shrink===2?2048:0}).then(t=>{let uploaded=t.onUpdate;return t.onUpdate=()=>{t.onUpdate=null,uploaded?.(t),squeeze(t,"paper")},this.uniforms.uSheet.value=t}).catch(e=>(console.warn("Paper map unavailable:",e.message),null)),loader.load("ui/map/province.png",t=>{t.wrapS=t.wrapT=THREE2.ClampToEdgeWrapping,this.uniforms.uProvince.value=t});let mat=new THREE2.MeshStandardMaterial({color:16777215,roughness:1,metalness:0,depthWrite:!1}),place={value:new THREE2.Matrix3},port=new THREE2.Vector4;mat.onBeforeCompile=sh=>{patchCloudShadow(sh,cloudUniforms()),sh.fragmentShader=sh.fragmentShader.replace("float cloudShade = cloudShadow(cloudWP);","float cloudShade = mix(cloudShadow(cloudWP), 1.0, 0.85);"),Object.assign(sh.uniforms,this.uniforms,{uMtPlace:place}),sh.vertexShader=sh.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vMtPos;`).replace("#include <project_vertex>",`#include <project_vertex>
vMtPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vMtPos;
uniform mat3 uMtPlace;
`+MAP_GLSL).replace("#include <logdepthbuf_fragment>",`
          #if defined(USE_LOGDEPTHBUF) && !defined(USE_REVERSEDEPTHBUF)
            vec3 mtAt = uMtPlace * vec3(gl_FragCoord.xy, 1.0);          // (east, north, 1) / distance
            vec2 mtP = mtAt.xy / max(mtAt.z, 1e-7);
          #else
            vec2 mtP = vec2(vMtPos.x, -vMtPos.z);
          #endif
          vec2 mtIn = min(mtP - uProvBox.xy, uProvBox.xy + uProvBox.zw - mtP);
          bool mtUnder = min(mtIn.x, mtIn.y) > 40.0;                    // (the land ends 30 m inside this box; its rim hangs down, the sheet before it covers that)
          #if defined(USE_LOGDEPTHBUF) && !defined(USE_REVERSEDEPTHBUF)
            gl_FragDepth = mtUnder || mtAt.z < 1e-7 ? 1.0 : min(log2(1.0 + 1.004 / mtAt.z) * logDepthBufFC * 0.5, 1.0);
          #endif`).replace("#include <map_fragment>",`#include <map_fragment>
          float mtPixel = max(length(fwidth(mtP)), 1e-3);
          if (min(mtIn.x, mtIn.y) > 40.0 + 3.0 * mtPixel && uMapMode < 0.2) diffuseColor.rgb = vec3(0.17, 0.155, 0.085);
          else diffuseColor.rgb = oldMap(mtP, mtPixel);`)},mat.customProgramCacheKey=()=>"cuulong-maptable-3";let g=new THREE2.PlaneGeometry(4e6,4e6);g.rotateX(-Math.PI/2),this.mesh=new THREE2.Mesh(g,mat),this.mesh.name="map-table",this.mesh.renderOrder=-5,this.mesh.position.y=-2.5,this.mesh.frustumCulled=!1,this.mesh.userData.noShadow=!0,this.mesh.userData.noReflect=!0,this.mesh.onBeforeRender=(renderer,scene,camera)=>{let e=camera.matrixWorldInverse.elements,p=camera.projectionMatrix.elements,at=camera.matrixWorld.elements,v=renderer.getCurrentViewport(port),M=place.value.elements,h=Math.max(at[13]-this.mesh.position.y,.001),ox=(p[8]-1-2*v.x/v.z)/p[0],oy=(p[9]-1-2*v.y/v.w)/p[5];for(let i=0;i<3;i++){let a=i===0?2/(v.z*p[0]):i===1?0:ox,b=i===1?2/(v.w*p[5]):i===0?0:oy,c=i===2?1:0,near=-(e[4]*a+e[5]*b-e[6]*c)/h;M[i*3]=at[12]*near+e[0]*a+e[1]*b-e[2]*c,M[i*3+1]=-at[14]*near-(e[8]*a+e[9]*b-e[10]*c),M[i*3+2]=near}}}update(camera){let h=camera.position.y,k=Math.min(Math.max((h-7e3)/13e3,0),1);this.uniforms.uMapMode.value=k*k*(3-2*k)}};import*as THREE6 from"three";import*as THREE3 from"three";var MAX_PITS=8,MAX_ROCKS=8,ROCK_PTS=12,MAX_HERO=6,MAX_LAKES=8,HERO_GLSL=`
uniform vec4 uHeroBox[${MAX_HERO}];   // sculpted places showing now (hero-ground.js): this ground is left out there
bool inHeroBox(vec2 p) {
  for (int i = 0; i < ${MAX_HERO}; i++) if (p.x > uHeroBox[i].x && p.y > uHeroBox[i].y && p.x < uHeroBox[i].z && p.y < uHeroBox[i].w) return true;
  return false;
}
uniform vec4 uHeroLake[${MAX_LAKES}];  // their lakes: east, north, reach, height of the water
float lakeFlat(vec2 p, float y) {     // no water of the map above it, on the slopes around, while the sculpted ground isn't there yet
  float k = 1.0; for (int i = 0; i < ${MAX_LAKES}; i++) if (distance(p, uHeroLake[i].xy) < uHeroLake[i].z) k = 1.0 - smoothstep(0.03, 0.28, y - uHeroLake[i].w);
  return k;
}
`,CUTS={},CUT_GLSL=HERO_GLSL+`
uniform int uPitN; uniform vec4 uPitAB[${MAX_PITS}], uPitCD[${MAX_PITS}];
bool cutOut(vec2 p, float collar) {
  if (collar < 0.5 && inHeroBox(p)) return true;
  for (int i = 0; i < uPitN; i++) {
    vec4 X = vec4(uPitAB[i].xz, uPitCD[i].xz), Y = vec4(uPitAB[i].yw, uPitCD[i].yw), s = (X.yzwx - X) * (p.y - Y) - (Y.yzwx - Y) * (p.x - X);
    if (all(greaterThanEqual(s, vec4(0.0))) || all(lessThanEqual(s, vec4(0.0)))) return true;
  }
  return false;
}
`,EDITS_GLSL=HERO_GLSL+`
uniform int uPitN;
uniform vec4 uPitAB[${MAX_PITS}];     // corners a, b
uniform vec4 uPitCD[${MAX_PITS}];     // corners c, d (a convex quad)
uniform int uRockN;
uniform vec4 uRockBox[${MAX_ROCKS}];  // bounding box (+ edge) of each rock polygon
uniform vec2 uRockPts[${MAX_ROCKS*ROCK_PTS}];
float teCross(vec2 a, vec2 b, vec2 p) { return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x); }
bool inDryPit(vec2 p) {
  for (int i = 0; i < ${MAX_PITS}; i++) {
    if (i >= uPitN) break;
    vec2 a = uPitAB[i].xy, b = uPitAB[i].zw, c = uPitCD[i].xy, d = uPitCD[i].zw;
    float s1 = teCross(a, b, p), s2 = teCross(b, c, p), s3 = teCross(c, d, p), s4 = teCross(d, a, p);
    if ((s1 >= 0.0 && s2 >= 0.0 && s3 >= 0.0 && s4 >= 0.0) || (s1 <= 0.0 && s2 <= 0.0 && s3 <= 0.0 && s4 <= 0.0)) return true;
  }
  return false;
}
// 0..1: inside a bare-rock polygon (soft over the last 3 m inside its edge)
float bareRock(vec2 p) {
  float k = 0.0;
  for (int i = 0; i < ${MAX_ROCKS}; i++) {
    if (i >= uRockN) break;
    vec4 bx = uRockBox[i];
    if (p.x < bx.x || p.y < bx.y || p.x > bx.z || p.y > bx.w) continue;
    bool inside = false;
    float dmin = 1e9;
    for (int j = 0; j < ${ROCK_PTS}; j++) {
      vec2 a = uRockPts[i * ${ROCK_PTS} + j], b = uRockPts[i * ${ROCK_PTS} + (j + 1) % ${ROCK_PTS}];
      if ((a.y > p.y) != (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y + 1e-6) + a.x) inside = !inside;
      vec2 ab = b - a; float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
      dmin = min(dmin, length(p - a - ab * t));
    }
    if (inside) k = max(k, smoothstep(0.0, 3.0, dmin));
  }
  return k;
}
`;function editUniforms(){return Object.assign(CUTS,{uPitN:{value:0},uHeroBox:{value:Array.from({length:MAX_HERO},()=>new THREE3.Vector4(1,1,0,0))},uHeroLake:{value:Array.from({length:MAX_LAKES},()=>new THREE3.Vector4(0,0,-1,0))},uPitAB:{value:Array.from({length:MAX_PITS},()=>new THREE3.Vector4)},uPitCD:{value:Array.from({length:MAX_PITS},()=>new THREE3.Vector4)},uRockN:{value:0},uRockBox:{value:Array.from({length:MAX_ROCKS},()=>new THREE3.Vector4)},uRockPts:{value:Array.from({length:MAX_ROCKS*ROCK_PTS},()=>new THREE3.Vector2)}})}function applyEdits(U,pits,rocks,heightAt,ex){if(pits=pits.slice(0,MAX_PITS),U.uPitN.value=pits.length,pits.forEach(({poly},i)=>{U.uPitAB.value[i].set(poly[0][0],poly[0][1],poly[1][0],poly[1][1]),U.uPitCD.value[i].set(poly[2][0],poly[2][1],poly[3][0],poly[3][1])}),rocks=rocks.slice(0,MAX_ROCKS),U.uRockN.value=rocks.length,rocks.forEach((poly,i)=>{let pts=poly.length>ROCK_PTS?Array.from({length:ROCK_PTS},(_,k)=>poly[Math.floor(k*poly.length/ROCK_PTS)]):poly,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);U.uRockBox.value[i].set(Math.min(...xs)-1,Math.min(...ys)-1,Math.max(...xs)+1,Math.max(...ys)+1);for(let k=0;k<ROCK_PTS;k++){let p=pts[Math.min(k,pts.length-1)];U.uRockPts.value[i*ROCK_PTS+k].set(p[0],p[1])}}),!pits.length)return null;let pos=[],col=[],idx=[],wallTop=[.33,.24,.16],wallFoot=[.22,.16,.11],floorC=[.36,.29,.21],vert=(x,y,n,c,v=0)=>{pos.push(x,y,-n);let s=.9+.2*(Math.sin(x*1.7+n*2.3)*.5+.5)+v;return col.push(c[0]*s,c[1]*s,c[2]*s),pos.length/3-1};for(let{poly,floor,open}of pits){let fy=(floor-.03)*ex,f=poly.map(([e,n])=>vert(e,fy,n,floorC));idx.push(f[0],f[1],f[2],f[0],f[2],f[3]);for(let s=0;s<4;s++){if(open?.includes(s))continue;let[a,b]=[poly[s],poly[(s+1)%4]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.ceil(L)+1),prev=null;for(let k=0;k<n;k++){let t=k/(n-1),e=a[0]+(b[0]-a[0])*t,nn=a[1]+(b[1]-a[1])*t,top=Math.max(heightAt(e,nn),floor+.2)*ex+.12,pair=[vert(e,fy,nn,wallFoot),vert(e,top,nn,wallTop)];prev&&idx.push(prev[0],pair[0],pair[1],prev[0],pair[1],prev[1]),prev=pair}}}let g=new THREE3.BufferGeometry;g.setAttribute("position",new THREE3.Float32BufferAttribute(pos,3)),g.setAttribute("color",new THREE3.Float32BufferAttribute(col,3)),g.setIndex(idx),g.computeVertexNormals();let m=new THREE3.MeshStandardMaterial({vertexColors:!0,roughness:1,metalness:0,side:THREE3.DoubleSide});m.onBeforeCompile=sh=>patchCloudShadow(sh,cloudUniforms()),m.customProgramCacheKey=()=>"cuulong-cloud-std-v1";let mesh=new THREE3.Mesh(g,m);return mesh.name="dry-pits",mesh.receiveShadow=!0,mesh}import*as THREE4 from"three";var SIZE2=840,REACH=3,BASE=8,blank=()=>{let t=new THREE4.DataTexture(new Uint8Array([0,0,0,0]),1,1);return t.needsUpdate=!0,t},CANAL_UNIFORMS={uCanalMap:{value:blank()},uCanalBox:{value:new THREE4.Vector4(0,0,1/SIZE2,0)}},CANAL_GLSL=`
uniform sampler2D uCanalMap; uniform vec4 uCanalBox;
// is the ground at p (east, north), y m high, dug away by a canal or river bank?
bool inCanal(vec2 p, float y) {
  vec2 q = (p - uCanalBox.xy) * uCanalBox.z; if (uCanalBox.w < 0.5 || max(abs(q.x), abs(q.y)) > 0.499) return false;
  vec2 c = textureLod(uCanalMap, q + 0.5, 0.0).rg; return c.r > 0.5 && y > c.g - 7.965;
}
`,S={target:null,scene:null,cam:null,mesh:null,pieces:new Set,dirty:!1,at:new THREE4.Vector2(1e9,0),res:1024,draws:0,ok:!1};function addCut(strip){S.pieces.add(strip),S.dirty=!0}function removeCut(strip){S.pieces.delete(strip)&&(S.dirty=!0)}var CUT_REACH=SIZE2/2-50;function setup(renderer){S.res=Math.min(1024,renderer.capabilities.maxTextureSize),S.target=new THREE4.WebGLRenderTarget(S.res,S.res,{type:THREE4.HalfFloatType,format:THREE4.RGFormat,depthBuffer:!1,generateMipmaps:!1,minFilter:THREE4.LinearFilter,magFilter:THREE4.LinearFilter}),S.cam=new THREE4.Camera,S.scene=new THREE4.Scene;let m=new THREE4.ShaderMaterial({uniforms:{uBox:CANAL_UNIFORMS.uCanalBox},depthTest:!1,depthWrite:!1,side:THREE4.DoubleSide,forceSinglePass:!0,transparent:!0,blending:THREE4.CustomBlending,blendEquation:THREE4.MaxEquation,blendSrc:THREE4.OneFactor,blendDst:THREE4.OneFactor,vertexShader:`uniform vec4 uBox; attribute float aLevel; varying float vD, vL;
      void main() { vD = position.z; vL = aLevel; gl_Position = vec4((position.xy - uBox.xy) * uBox.z * 2.0, 0.0, 1.0); }`,fragmentShader:`varying float vD, vL; void main() { gl_FragColor = vec4(clamp(0.5 + vD / ${(2*REACH).toFixed(1)}, 0.0, 1.0), vL + ${BASE.toFixed(1)}, 0.0, 1.0); }`});S.mesh=new THREE4.Mesh(new THREE4.BufferGeometry,m),S.mesh.frustumCulled=!1,S.scene.add(S.mesh);let was=renderer.getRenderTarget();renderer.setRenderTarget(S.target),renderer.compileAsync(S.scene,S.cam).catch(()=>{}).then(()=>{S.ok=!0}),renderer.setRenderTarget(was)}function merge(){let nv=0,ni=0;for(let p of S.pieces)nv+=p.pos.length,ni+=p.idx.length;let g=S.mesh.geometry,old=g.attributes.position;if(!old||old.array.length<nv||g.index.array.length<ni){g.dispose();let n=S.mesh.geometry=new THREE4.BufferGeometry,cv=Math.ceil(nv*1.4/3)*3+300,ci=Math.ceil(ni*1.4/3)*3+300;n.setAttribute("position",new THREE4.BufferAttribute(new Float32Array(cv),3).setUsage(THREE4.DynamicDrawUsage)),n.setAttribute("aLevel",new THREE4.BufferAttribute(new Float32Array(cv/3),1).setUsage(THREE4.DynamicDrawUsage)),n.setIndex(new THREE4.BufferAttribute(new Uint32Array(ci),1).setUsage(THREE4.DynamicDrawUsage))}let G=S.mesh.geometry,P=G.attributes.position,V=G.attributes.aLevel,I=G.index,v=0,i=0;for(let p of S.pieces){P.array.set(p.pos,v);let o=v/3;V.array.fill(p.level||0,o,o+p.pos.length/3);for(let k=0;k<p.idx.length;k++)I.array[i++]=p.idx[k]+o;v+=p.pos.length}P.needsUpdate=V.needsUpdate=I.needsUpdate=!0,G.setDrawRange(0,ni)}function updateCanalCut(renderer,camera){let p=camera.position,x=p.x,n=-p.z,moved=Math.max(Math.abs(x-S.at.x),Math.abs(n-S.at.y))>44,U=CANAL_UNIFORMS;if(!S.pieces.size){U.uCanalBox.value.w=0,S.dirty=!1;return}if(!S.dirty&&!moved||(S.target||setup(renderer),!S.ok))return;S.dirty&&merge();let step=SIZE2/S.res;S.at.set(Math.round(x/step)*step,Math.round(n/step)*step),S.dirty=!1,S.draws++,U.uCanalBox.value.set(S.at.x,S.at.y,1/SIZE2,1);let r=renderer,was=r.getRenderTarget(),col=r.getClearColor(new THREE4.Color),al=r.getClearAlpha(),auto=r.autoClear,sh=r.shadowMap.autoUpdate,need=r.shadowMap.needsUpdate;r.shadowMap.autoUpdate=!1,r.shadowMap.needsUpdate=!1,r.autoClear=!1,U.uCanalMap.value=S.target.texture,r.setRenderTarget(S.target),r.setClearColor(0,0),r.clear(!0,!1,!1),r.render(S.scene,S.cam),r.setRenderTarget(was),r.setClearColor(col,al),r.autoClear=auto,r.shadowMap.autoUpdate=sh,r.shadowMap.needsUpdate=need}var CURRENT_GLSL=`${NOISE_GLSL}
struct Current { float tone, ripples, foam, leaf; vec2 slope; };      // colour (+ light, - dark), amount of ripples, foam 0..1, leaves 0..1, slope of the surface
#define SILT vec3(1.15, 1.0, 0.72)      // (more silt is not only lighter but redder: colour *= 1.0 + tone * SILT)
float currentBin(vec2 d) { return mod(degrees(atan(d.x, d.y)) + 45.0, 360.0) / 15.0; }                   // d: east, north; as in the masks: clockwise from north-west
// the patterns of direction number i; t: s, v: m/s, open: 0 at the bank .. 1 in the river, px: m per pixel, size: 1 river, less: canal
Current currentIn(highp vec2 P, float i, float t, float v, float open, float px, float size) {
  Current c; float a = radians(i * 15.0 - 45.0); vec2 d = vec2(sin(a), cos(a)), n = vec2(-d.y, d.x);
  highp vec2 q = vec2(dot(P, d) - t * v, dot(P, n)) / size + i * 37.0; float p = px / size;
  q.y += 24.0 * (pnoise(q / vec2(76.0, 57.0)) - 0.5) + 5.0 * (pnoise(q / vec2(19.0, 16.0) + 3.0) - 0.5);                 // (nothing runs quite straight)
  float s1 = pnoise(q / vec2(163.0, 41.0)), s2 = pnoise(q / vec2(64.0, 13.0) + 17.0), s3 = pnoise(q / vec2(19.0, 3.5) + 5.0), k3 = 1.0 - smoothstep(0.6, 2.5, p), k2 = 1.0 - smoothstep(2.5, 9.0, p);
  c.tone = ((smoothstep(0.42, 0.58, s1) - 0.5) * 0.13 + (s1 - 0.5) * 0.10) * (1.0 - smoothstep(12.0, 45.0, p)) + (s2 - 0.5) * 0.14 * k2 + (s3 - 0.5) * 0.07 * k3;      // (a front between two waters: clear on one side of the seam)
  float seam = (1.0 - smoothstep(0.012, 0.050 + 0.006 * p, abs(s1 - 0.5))) * smoothstep(0.42, 0.68, s2 * 0.4 + pnoise(q / vec2(27.0, 19.0)) * 0.6);      // (here and there along the line)
  c.ripples = mix(0.78, 1.12, s2) * (1.0 - 0.50 * seam * k2) * (1.0 + 0.5 * (s3 - 0.5) * k3);
  // Seen from above only a small part of the broken seam is foam. Keep its width from growing with the pixel.
  float near = 1.0 - smoothstep(0.05, 0.35, p);
  c.foam = seam * 0.075 * (1.0 - near) * k2; c.leaf = 0.0; c.slope = vec2(0.0);
  if (p < 3.0) {      // boils
    highp vec2 g = q / vec2(21.0, 17.0), id = floor(g); float h = dice(id), l = t * (0.045 + 0.03 * h) + h * 7.0, m = floor(l), age = l - m;
    vec4 r = vec4(dice(id + vec2(m * 5.0, 11.0)), dice(id + vec2(23.0, m * 3.0)), dice(id + vec2(m, 41.0)), dice(id.yx + m * 7.0));
    vec2 o = (g - id - 0.32 - 0.36 * r.xy) * vec2(21.0, 17.0); o += 1.3 * (vec2(pnoise(q / 2.3), pnoise(q / 2.3 + 9.0)) - 0.5);
    float R = (1.6 + 4.2 * r.z) * sqrt(age + 0.04), e = length(o), on = step(0.50, r.w) * open * sin(3.1416 * min(age * 1.15, 1.0)) * (1.0 - smoothstep(1.0, 3.0, p));
    float in1 = 1.0 - smoothstep(R * 0.70, R, e), rim = exp(-pow((e - R) / (0.22 * R + 0.25), 2.0));
    c.ripples *= 1.0 + on * (0.55 * rim - 0.70 * in1); c.tone += on * 0.085 * in1; c.slope += (d * o.x + n * o.y) / max(e, 0.1) * (on * 0.022 * rim);
    seam = max(seam, 0.45 * on * rim);
  }
  if (near > 0.0) {   // what swims: flakes of foam, torn leaves; most of it along the seams
    highp vec2 w = q + 0.35 * (vec2(pnoise(q * 1.7), pnoise(q * 1.7 + 31.0)) - 0.5);      // (the current draws the foam out into thin torn strings)
    float f1 = pnoise(w * vec2(0.62, 3.3)), f2 = pnoise(w * vec2(3.6, 9.5) + 7.0), f3 = pnoise(w * vec2(19.0, 27.0) + 3.0);
    float lace = f1 * 0.50 + (1.0 - abs(2.0 * f2 - 1.0)) * 0.26 + f3 * 0.24;
    c.foam += near * smoothstep(0.0, 0.15, lace - mix(0.97, 0.70, seam)) * (0.40 + 0.60 * f3);
    highp vec2 g = q / 0.62, id = floor(g); float h = dice(id + 3.0), z = dice(id.yx + 19.0) * 6.283; vec2 o = g - id - 0.3 - 0.4 * vec2(dice(id + 7.0), dice(id + 13.0));
    o = vec2(o.x * cos(z) + o.y * sin(z), o.y * cos(z) - o.x * sin(z)) * vec2(1.0, 2.6);
    c.leaf = near * step(0.985 - 0.16 * seam, h) * (1.0 - smoothstep(0.07, 0.10 + 0.6 * p, length(o)));
  }
  return c;
}
// bin: currentBin() or the masks' fourth channel, see binOf
Current waterCurrent(highp vec2 P, float bin, float t, float v, float open, float px, float size) {
  // one direction at a place; where the next one begins the pattern fades away and comes back, along crooked lines that lie still.
  // (both on top of each other: Windows translated the ground 3 s longer)
  float b = bin + 0.9 * (pnoise(P / (170.0 * size) + 11.0) - 0.5), i = floor(b + 0.5), k = 1.0 - smoothstep(0.32, 0.50, abs(b - i));
  Current c = currentIn(P, mod(i, 24.0), t, v, open, px, size);
  c.tone *= k; c.ripples = mix(1.0, c.ripples, k); c.foam *= k; c.leaf *= k; c.slope *= k; return c;
}
float binOf(float code) { float k = code * 255.0; return k > 254.5 ? 12.0 : clamp((k - 128.0) / 126.0, 0.0, 0.9999) * 24.0; }
// the wind over open water: x amount of ripples, y of waves; w: where it blows to (east, north)
vec2 windOnWater(highp vec2 P, vec2 w, float t, float px) {
  highp vec2 q = vec2(dot(P, w) - t * 2.4, dot(P, vec2(-w.y, w.x)));
  float g = pnoise(q / vec2(240.0, 105.0)) * 0.5 + pnoise(q / vec2(71.0, 31.0) + 9.0) * 0.3 + pnoise(q / vec2(19.0, 8.0) + 21.0) * 0.2, lane = pnoise(q / vec2(51.0, 6.7) + 31.0);
  float k = smoothstep(0.34, 0.64, g);
  return vec2(mix(0.46, 1.10, k) * (1.0 - 0.34 * smoothstep(0.60, 0.80, lane) * (1.0 - smoothstep(1.2, 4.0, px))), mix(0.6, 1.0, k));
}
`;import*as THREE5 from"three";var N=160,blank2=new THREE5.DataTexture(new Uint8Array(4),1,1);blank2.needsUpdate=!0;var FX={uFx:{value:blank2},uFxM:{value:new THREE5.Matrix4},uFxEye:{value:new THREE5.Vector4}},FX_GLSL=`
uniform sampler2D uFx; uniform highp mat4 uFxM; uniform highp vec4 uFxEye;
// at W: x, y slope (east, north), z foam 0..1; far: m to what is mirrored (stays as it is where nothing is known); edge: how dark the line is
// where something stands in the water 0..1
vec3 waterFx(highp vec3 W, float dist, inout float far, inout float edge) {
  if (uFxEye.w < 0.5 || dist > 1500.0) return vec3(0.0);
  highp vec4 c = uFxM * vec4(W - uFxEye.xyz, 1.0); vec2 uv = c.xy / max(c.w, 1e-3) * 0.5 + 0.5;
  if (max(abs(uv.x - 0.5), abs(uv.y - 0.5)) > 0.5) return vec3(0.0);
  vec4 q = textureLod(uFx, uv, 0.0); if (q.w > 0.0) far = q.w;
  edge = clamp(-q.z, 0.0, 1.0) * (1.0 - smoothstep(0.05, 0.16, abs(W.y - uRefl.y)));      // (the line: only on the water that is mirrored)
  return vec3(q.xy, clamp(q.z, 0.0, 1.0));
}
`,FULL="varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }",EDGE=`
varying vec2 vP; uniform highp mat4 uBack, uToMap, uFromMap; uniform highp sampler2D tDepth; uniform vec2 uMapPx; uniform vec4 uPlane; uniform float uTime, uPix; uniform highp vec4 uShip[6]; uniform vec3 uShipL[6]; uniform int uShips;      // boats under way: place, heading; half length, how far behind them, half breadth
${NOISE_GLSL}
uniform highp vec3 uAt;
void main() {
  gl_FragColor = vec4(0.0);
  highp vec4 a = uBack * vec4(vP, 0.0, 1.0); highp vec3 d = normalize(a.xyz / a.w);
  if (uPlane.w < 0.5 || d.y > -0.0008) return;
  float t = uPlane.x / d.y; if (t > 1500.0) return;                    // (uPlane.x: height of the water, less than 0)
  highp vec3 W = d * t; highp vec4 m = uToMap * vec4(W, 1.0); vec2 uv = m.xy / m.w; float free = 5.0 + 0.33 * t; gl_FragColor.w = free;
  if (max(abs(uv.x - 0.5), abs(uv.y - 0.5)) > 0.499) return;
  vec2 g = uv * uMapPx - 0.5, dir = normalize(d.xz), fr = fract(g); ivec2 i0 = ivec2(floor(g)); float s = 9.0, sum = 0.0;
  for (int k = 0; k < 4; k++) {
    ivec2 o = ivec2(k & 1, k >> 1), i = clamp(i0 + o, ivec2(0), ivec2(uMapPx) - 1); float z = texelFetch(tDepth, i, 0).r, b = (o.x == 1 ? fr.x : 1.0 - fr.x) * (o.y == 1 ? fr.y : 1.0 - fr.y);
    if (z <= 0.0) { sum += b * free; continue; }
    highp vec4 q = uFromMap * vec4((vec2(i) + 0.5) / uMapPx * 2.0 - 1.0, 1.0 - 2.0 * z, 1.0); highp vec3 Q = q.xyz / q.w;
    float h = Q.y - uPlane.x, e = dot(Q.xz - W.xz, dir), side = abs(dot(Q.xz - W.xz, vec2(-dir.y, dir.x)));      // what is mirrored there: its height, how far behind this point it stands
    sum += b * max(e, 0.02);
    if (h > 0.9 || e < -0.4) continue;
    s = min(s, max(e, 0.0) + h * 0.15 + max(side - 0.02 * t, 0.0));
  }
  gl_FragColor.w = max(sum, 0.02);
  if (s > 2.5 || t > 90.0) return;
  for (int i = 0; i < uShips; i++) { vec2 r = W.xz - uShip[i].xy, h = uShip[i].zw; float al = dot(r, h); if (al < uShipL[i].x && al > -uShipL[i].y && abs(dot(r, vec2(-h.y, h.x))) < uShipL[i].z) return; }      // (they have moved on since the scene was mirrored: their line is drawn with the wake)
  float deep = uPix * t * t / max(-uPlane.x, 0.3), w0 = 0.028, w = max(w0, 0.45 * deep), near = 1.0 - smoothstep(35.0, 85.0, t);      // (metres of water behind one pixel)
  highp vec2 P = W.xz + uAt.xz; float n1 = pnoise(P * 1.7 + uTime * 0.13), n2 = pnoise(P * 9.0 - uTime * 0.21), n3 = pnoise(P * 31.0);
  // the water runs up and down on what stands in it: the dark wet line is now narrow, now wide; outside it a broken pale one of froth
  float run = 0.5 + 0.5 * sin(uTime * 1.9 + 11.0 * n1 + 5.0 * n2), dark = exp(-pow(abs(s / (w * (0.8 + 0.8 * run))), 2.0)) * w0 / w * 1.7;
  float c = (s - 0.05 - 0.05 * run) / max(0.018 + 0.02 * n2, 0.4 * deep), pale = exp(-c * c) * smoothstep(0.50, 0.78, 0.55 * n2 + 0.45 * n3 + 0.30 * (n1 - 0.4)) * min(1.0, 0.03 / max(0.4 * deep, 0.03));
  gl_FragColor.z = near * (0.55 * pale - min(dark, 0.85) - 0.20 * exp(-s / 0.45));
}`,WAKE_V=`
attribute vec4 aAt, aDir, aHull; uniform highp mat4 uFxM; varying vec2 vQ; varying vec4 vDir, vHull; varying float vFade;
void main() {
  float v = aDir.z, still = aDir.w, L = aHull.x, B = aHull.y, front = 0.4 + 0.5 * B;                    // still: 1 = it lies in a current
  float back = mix(1.5 * L + 14.0 + 17.0 * v, 0.9 * L + 5.0 * B + 1.5 + 3.0 * v, still), wide = B * 0.5 + 0.36 * back * 1.12 + 0.7;
  vQ = vec2(position.x * wide, mix(-front, back, position.y)); vDir = aDir; vHull = aHull; vFade = aAt.w;
  vec3 p = aAt.xyz + vec3(-aDir.y * vQ.x - aDir.x * vQ.y, 0.0, aDir.x * vQ.x - aDir.y * vQ.y);
  gl_Position = uFxM * vec4(p, 1.0);
}`,WAKE_F=`
varying vec2 vQ; varying vec4 vDir, vHull; varying float vFade; uniform float uTime;
${NOISE_GLSL}
void main() {
  float L = vHull.x, B = vHull.y, v = max(vDir.z, 0.05), still = vDir.w, c = abs(vQ.x), d = vQ.y, t = d - 0.98 * L, px = max(length(fwidth(vQ)), 1e-3);      // m from the track, behind the stem, behind the stern
  float e = clamp(d / (0.4 * L), 0.0, 1.0), hull = B * 0.5 * (1.0 - pow(1.0 - e, vHull.z)) * (1.0 - 0.35 * smoothstep(0.55, 1.0, d / L));
  float end = mix(1.5 * L + 14.0 + 17.0 * v, 0.9 * L + 5.0 * B + 1.5 + 3.0 * v, still), run = mix(smoothstep(0.3, 3.2, v), smoothstep(0.15, 0.9, v) * 0.55, still), out1 = 1.0 - smoothstep(0.30, 1.0, d / end), back = max(t, 0.0);
  // the two waves of this point: k0 the one straight behind, q = tangent of the angle between a wave's way and the track
  float k0 = 9.81 / (v * v), D = max(d + 0.03 * L, 0.02), T = max(c / D, 1e-3), u = 2.8284 * T, r = sqrt(max(1.0 - u * u, 0.0)), rim = exp(-max(c - 0.35355 * D, 0.0) * (1.5 * k0 * 0.55 + 0.4));
  vec2 q = u < 1.0 ? vec2(2.0 * T / (1.0 + r), (1.0 + r) / (4.0 * T)) : vec2(0.7071), o = sqrt(1.0 + q * q), k = k0 * o * o;
  vec2 A = vHull.w * vec2(0.34, 0.85) * pow(max(1.0 - u * u, 0.0) + 0.07, -0.25) / sqrt(1.0 + D * k0 / 9.0);
  A *= exp(-0.5 * pow(k * (0.06 * B + 0.02), vec2(2.0))) * (1.0 - smoothstep(vec2(1.0), vec2(2.6), k * px)) * rim * out1 * smoothstep(-0.02 * L - 0.2, 0.12 * L + 0.2, d);
  if (still > 0.5) A.x *= 0.4;
  vec2 s = -A * k * sin(k0 * o * (c * q - D)); float to = (s.x + s.y * 0.0) / o.x + s.y / o.y, side = s.x * q.x / o.x + s.y * q.y / o.y;      // slope along the boat's way and away from the track
  { float g = 1.0 / (1.0 + 2.2 * length(vec2(to, side))); to *= g; side *= g; }                      // (water breaks before it stands steeper)
  // foam: at the stem, on the first of the slanting waves, and the water churned up behind the propeller
  float arm = max(hull + 0.1, 0.15 * B + d * 0.3541), g = (c - arm) / (0.3 + 0.05 * d), arms = exp(-g * g) * out1 * step(0.0, d);
  float stem = exp(-pow(abs((c - hull - 0.05)) / (0.12 + 0.03 * max(d, 0.0)), 2.0)) * exp(-max(d, 0.0) / (0.25 * L)) * smoothstep(-0.5, 0.1, d), wash = smoothstep(-0.05 * L, 0.02 * L, t) * exp(-pow(c / (0.3 * B + 0.045 * back), 2.0));
  float f = run * max(max(1.1 * stem, 0.6 * arms * exp(-max(d, 0.0) / (0.8 * L))), wash * (0.7 * exp(-back / (1.0 + 0.6 * v)) + 0.55 * exp(-back / (3.0 + 4.5 * v))));
  if (still > 0.5) {      // in a current: smooth water that turns slowly behind it, with flecks of foam; pairs of eddies drift away
    float w = 0.8 * B + 0.12, z = (back - 0.7 * v * uTime) / (4.4 * w), n = floor(z), sgn = mod(n, 2.0) * 2.0 - 1.0; vec2 m = vec2(vQ.x - sgn * 0.42 * w, (fract(z) - 0.5) * 4.4 * w) / (0.45 * w + 0.03 * back);
    float eddy = exp(-dot(m, m)) * step(0.0, t) * exp(-back / (7.0 * w)) * run; s = vec2(0.0); to += eddy * 0.16 * m.y; side -= eddy * 0.16 * m.x * sign(vQ.x);
    f = max(0.35 * run * stem, 0.30 * eddy);
  }
  vec2 p = vec2(vQ.x, d - v * uTime); float n1 = pnoise(p * vec2(1.4, 0.6)); vec2 b = mat2(0.8, 0.6, -0.6, 0.8) * p + 0.7 * vec2(n1, pnoise(p.yx * 1.1 + 19.0));      // (the foam stays where it is, the boat leaves it behind)
  float n2 = pnoise(b * 3.1 + 7.0), n3 = pnoise(mat2(0.6, 0.8, -0.8, 0.6) * b * 8.7 + 3.0 * n2);
  float lace = 0.42 * n1 + 0.34 * mix(1.0 - abs(2.0 * n2 - 1.0), 0.7, smoothstep(0.1, 0.4, px)) + 0.24 * mix(1.0 - abs(2.0 * n3 - 1.0), 0.7, smoothstep(0.03, 0.12, px)), foam = smoothstep(0.95 - 0.6 * f, 1.13 - 0.6 * f, lace);
  // churned water is rough in small, the waves die in it
  float mess = run * wash * exp(-back / (4.0 + 5.0 * v)); vec2 rough = (vec2(n2, n3) - 0.5) * 0.35 * mess; to = to * (1.0 - 0.7 * mess) + rough.x; side = side * (1.0 - 0.7 * mess) + rough.y;
  float lat = side * (vQ.x < 0.0 ? -1.0 : 1.0); vec2 w = vDir.xy * to + vec2(-vDir.y, vDir.x) * lat;                    // in the world: x, z
  float hug = still > 0.5 ? 0.0 : length(vec2(max(c - hull, 0.0), max(t, 0.0) + max(-d, 0.0)));      // m from the hull
  gl_FragColor = vec4(w.x, -w.y, foam * 0.75 + 0.30 * f * wash * (1.0 - foam) - (still > 0.5 ? 0.0 : (0.55 * exp(-hug / 0.10) + 0.18 * exp(-hug / 0.5)) * (1.0 - foam)), 0.0) * vFade;
}`,WaterFx=class{constructor(renderer,{time,tier="high"}={}){Object.assign(this,{renderer,time,scale:tier==="low"?.33:.5}),this.size=new THREE5.Vector2,this.target=new THREE5.WebGLRenderTarget(1,1,{type:THREE5.HalfFloatType,depthBuffer:!1,minFilter:THREE5.LinearFilter,magFilter:THREE5.LinearFilter,generateMipmaps:!1});let M=()=>({value:new THREE5.Matrix4}),quad=new THREE5.PlaneGeometry(2,2);this.edge=new THREE5.Mesh(quad,new THREE5.ShaderMaterial({uniforms:{uBack:M(),uToMap:M(),uFromMap:M(),tDepth:{value:null},uMapPx:{value:new THREE5.Vector2},uPlane:{value:new THREE5.Vector4},uAt:{value:new THREE5.Vector3},uTime:time,uPix:{value:0},uNoise4:NOISE4,uShip:{value:Array.from({length:6},()=>new THREE5.Vector4)},uShipL:{value:Array.from({length:6},()=>new THREE5.Vector3)},uShips:{value:0}},vertexShader:FULL,fragmentShader:EDGE,depthTest:!1,depthWrite:!1,blending:THREE5.NoBlending}));let g=new THREE5.InstancedBufferGeometry;g.setAttribute("position",new THREE5.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),g.setIndex([0,1,2,0,2,3]),g.instanceCount=0,this.rows=["aAt","aDir","aHull"].map(n=>{let a=new THREE5.InstancedBufferAttribute(new Float32Array(N*4),4);return a.setUsage(THREE5.DynamicDrawUsage),g.setAttribute(n,a),a}),this.wakes=new THREE5.Mesh(g,new THREE5.ShaderMaterial({uniforms:{uFxM:FX.uFxM,uTime:time,uNoise4:NOISE4},vertexShader:WAKE_V,fragmentShader:WAKE_F,side:THREE5.DoubleSide,forceSinglePass:!0,depthTest:!1,depthWrite:!1,transparent:!0,blending:THREE5.CustomBlending,blendEquation:THREE5.AddEquation,blendSrc:THREE5.OneFactor,blendDst:THREE5.OneFactor,blendSrcAlpha:THREE5.OneFactor,blendDstAlpha:THREE5.OneFactor}));for(let m of[this.edge,this.wakes])m.frustumCulled=!1;this.edge.renderOrder=-1,this.scene=new THREE5.Scene,this.scene.add(this.edge,this.wakes),this.flat=new THREE5.Camera,this._v=new THREE5.Matrix4,this._t=new THREE5.Matrix4}paint(camera,boats,still,mirror){let r=this.renderer,p=camera.position,[A,B,C]=this.rows,n=0;for(let list of[boats,still])for(let w2 of list){if(n>=N)break;let at=list===still?1:0,l=Math.hypot(w2.fx,w2.fz)||1,fx=w2.fx/l,fz=w2.fz/l,d=Math.hypot(w2.x-p.x,w2.z-p.z),far=at?130:1500;d>far||(A.setXYZW(n,w2.x+fx*w2.stem-p.x,w2.y-p.y,w2.z+fz*w2.stem-p.z,w2.fade*Math.min(1,(far-d)/(far*.2))),B.setXYZW(n,fx,fz,w2.v,at),C.setXYZW(n,w2.L,w2.B,w2.blunt,at?.01*Math.min(1,w2.B+.4):Math.min(.26,.03*w2.v*Math.sqrt(w2.B+.3))),n++)}let edge=!!(mirror&&DEPTH.on&&GLOBALS.uRefl.value.x&&!GLOBALS.uRefl.value.w),E=FX.uFxEye.value;if(!n&&!edge&&!this.more?.()){E.w=0;return}r.getDrawingBufferSize(this.size);let w=Math.max(64,Math.round(this.size.x*this.scale)),h=Math.max(64,Math.round(this.size.y*this.scale));(this.target.width!==w||this.target.height!==h)&&this.target.setSize(w,h),camera.updateMatrixWorld();let V=this._v.copy(camera.matrixWorldInverse).setPosition(0,0,0),T=this._t;FX.uFxM.value.multiplyMatrices(camera.projectionMatrix,V),E.set(p.x,p.y,p.z,1),FX.uFx.value=this.target.texture;for(let a of this.rows)a.clearUpdateRanges(),a.addUpdateRange(0,n*4),a.needsUpdate=n>0;this.wakes.geometry.instanceCount=n,this.wakes.visible=n>0;let U=this.edge.material.uniforms;if(U.uPlane.value.set(GLOBALS.uRefl.value.y-p.y,0,0,edge?1:0),this.edge.visible=edge,edge){let m=0;for(let w2 of boats){if(m>5)break;if(Math.abs(w2.x-p.x)+Math.abs(w2.z-p.z)>110)continue;let l=Math.hypot(w2.fx,w2.fz)||1;U.uShip.value[m].set(w2.x-p.x,w2.z-p.z,w2.fx/l,w2.fz/l),U.uShipL.value[m++].set(w2.L/2+.5,w2.L/2+.6+.9*w2.v,w2.B/2+.8)}U.uShips.value=m,T.makeTranslation(p.x,p.y,p.z),U.uBack.value.copy(FX.uFxM.value).invert(),U.uToMap.value.multiplyMatrices(mirror.matrix,T),U.uFromMap.value.copy(mirror.inverse).premultiply(T.makeTranslation(-p.x,-p.y,-p.z)),U.tDepth.value=mirror.target.depthTexture,U.uMapPx.value.set(mirror.target.width,mirror.target.height),U.uAt.value.set(p.x%512,0,p.z%512),U.uPix.value=2*Math.tan(camera.fov*Math.PI/360)/camera.zoom/this.size.y}let was=r.getRenderTarget(),c=r.getClearAlpha(),k=this._c||=new THREE5.Color;r.getClearColor(k),r.setRenderTarget(this.target),r.setClearColor(0,0),r.clear(!0,!1,!1),patient(()=>r.render(this.scene,this.flat)),r.setRenderTarget(was),r.setClearColor(k,c)}off(){FX.uFxEye.value.w=0}};var NO_CROP=new THREE6.DataTexture(new Uint8Array([0,0,0,255]),1,1);NO_CROP.needsUpdate=!0;var LAYERS_N=GROUND.uGroundTile.value.length,GLSL_COMMON=`${NOISE_GLSL}
varying vec3 vWPos;
varying vec2 vGroupUv;
varying vec3 vWNormal;
uniform sampler2D uMask;
uniform sampler2D uCrop;
uniform float uRice;
uniform vec4 uField;
uniform vec4 uMaskXf;
uniform float uTexelM;   // map texel size in metres
uniform float uDetail;   // strength of the procedural ground detail
uniform float uTime;
uniform float uExag;

// (both look into the picture of render/noise.js: worked out here, they were written out 242 times and took 11 s to compile)
float hash12(vec2 p) { return dice(p); }
float vnoise(vec2 p) { return pnoise(p); }
// hash of whole numbers, the same to the last bit in surface.js cellHash and land_map.py cell_hash
float cellHash(ivec2 p) {
  uint h = uint(p.x) * 374761393u + uint(p.y) * 668265263u;
  h = (h ^ (h >> 13)) * 1274126177u;
  return float((h ^ (h >> 16)) & 65535u) / 65536.0;
}
// side q of the n strips of a block (m from the block's edge): no two strips are equally wide
float stripSide(ivec2 b, float q, float n, float w) {
  return q < 0.5 ? 0.0 : q > n - 0.5 ? n * w : (q + (cellHash(ivec2(b.x * 13 + int(q), b.y * 7 + 1)) - 0.5) * 0.45) * w;
}
// a field's direction of strips (0..59); 60: the small plots of the upper fields round the hills (codes 241, 243, 245); -1: no field
int stepOf(int c) { return c < 240 ? c % 60 : (c & 1) == 1 && c < 246 ? 60 : -1; }
float kindOf(int c) { return float(c < 240 ? c / 60 - 1 : (c - 241) / 2); }
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
#ifdef LAND_PHOTO
// clouds left in the streamed 2.4 m photo mosaic: a mapped quad, scene (east, north), with a 60 m soft edge (Núi Sam north-west foot,
// 2024 mosaic); their white takes the canopy green of the village gardens around (warm sand and bare ground stay)
void photoClouds(vec2 p, inout vec3 c) {
  const vec4 X = vec4(-11758.0, -11000.0, -10480.0, -11317.0), Y = vec4(11823.0, 12600.0, 12160.0, 11386.0), U = X.yzwx - X, V = Y.yzwx - Y;
  vec4 d = (U * (p.y - Y) - V * (p.x - X)) * inversesqrt(U * U + V * V);                          // (clockwise quad: inside is negative)
  float q = smoothstep(-40.0, 60.0, -min(min(d.x, d.y), min(d.z, d.w))), hi = max(c.r, max(c.g, c.b));
  c = mix(c, vec3(0.05, 0.075, 0.028), q * smoothstep(0.11, 0.26, dot(c, LUMA)) * (1.0 - smoothstep(0.2, 0.42, (hi - min(c.r, min(c.g, c.b))) / max(hi, 1e-3))) * smoothstep(-0.03, 0.0, c.g - c.r));
}
#endif
// grass, weeds and dry earth of the bunds (also patchBundMaterial); a, b, c: the noise with cells of 6.7, 21 and 1.9 m
#define BUND_COLOUR(a, b, c) (mix(mix(vec3(0.072, 0.132, 0.028), vec3(0.150, 0.152, 0.060), smoothstep(0.38, 0.72, a)), vec3(0.205, 0.166, 0.106), smoothstep(0.56, 0.74, (b) * 0.6 + (a) * 0.4)) * (0.76 + 0.46 * (c)))
uniform mediump sampler2DArray uGround, uGroundN;   // ground photos: colour / OpenGL normals, one layer per surface
uniform vec3 uGroundMean[${LAYERS_N}];
uniform float uGroundTile[${LAYERS_N}];
uniform float uGroundOn;
// one ground photo at map point p (metres). Seen from afar a 2-3 m photo would average out to a flat colour, so the
// tile grows with distance in octaves (s, 2s; the second one rotated, which also hides the repeat) and the two are
// cross-faded by f: there is always grain of a few pixels on screen. Adds weight * colour and weight * normal (xy,
// map axes east / north).
void groundTap(int i, vec2 p, vec2 gx, vec2 gy, float s, float f, float w, inout vec3 col, inout vec2 nrm) {
  float t1 = uGroundTile[i] * s, t2 = t1 * 2.0, l = float(i);
  const mat2 R = mat2(0.6, 0.8, -0.8, 0.6);
  vec2 u1 = p / t1, u2 = R * p / t2 + 0.37;
  vec2 g1x = gx / t1, g1y = gy / t1, g2x = R * gx / t2, g2y = R * gy / t2;
  vec3 c = mix(textureGrad(uGround, vec3(u1, l), g1x, g1y).rgb, textureGrad(uGround, vec3(u2, l), g2x, g2y).rgb, f);
  vec2 n1 = textureGrad(uGroundN, vec3(u1, l), g1x, g1y).xy * 2.0 - 1.0;
  vec2 n2 = transpose(R) * (textureGrad(uGroundN, vec3(u2, l), g2x, g2y).xy * 2.0 - 1.0);
  col += w * c;
  nrm += w * mix(n1, n2, f);
}
`,GROUND_GLSL=GLSL_COMMON.slice(GLSL_COMMON.indexOf("float hash12(vec2 p)"),GLSL_COMMON.indexOf("// hash of whole numbers"))+GLSL_COMMON.slice(GLSL_COMMON.indexOf("uniform mediump sampler2DArray uGround"),GLSL_COMMON.length),BUND_GLSL=GLSL_COMMON.slice(GLSL_COMMON.indexOf("#define BUND_COLOUR"),GLSL_COMMON.indexOf("uniform mediump sampler2DArray uGround")),SHADE_LIGHT="vec3(1.07, 1.0, 0.89)",GRANITE_GLSL=`
vec3 graniteColour(float a, float b, float c) {
  vec3 g = mix(vec3(0.322, 0.304, 0.268), vec3(0.216, 0.202, 0.176), smoothstep(0.30, 0.75, b));
  g = mix(g, vec3(0.290, 0.238, 0.166), smoothstep(0.52, 0.80, a) * 0.50);
  g = mix(g, vec3(0.425, 0.420, 0.365), smoothstep(0.58, 0.78, c * 0.6 + b * 0.4) * 0.45);
  return mix(g, vec3(0.108, 0.100, 0.090), smoothstep(0.56, 0.76, 1.0 - 0.55 * a - 0.45 * c) * 0.72);
}
`,PITS_GLSL=`
bool inPits(vec2 p) {                          // in one of the dry excavations (inDryPit, four sides at a time)
  for (int i = 0; i < uPitN; i++) {
    vec4 X = vec4(uPitAB[i].xz, uPitCD[i].xz), Y = vec4(uPitAB[i].yw, uPitCD[i].yw), s = (X.yzwx - X) * (p.y - Y) - (Y.yzwx - Y) * (p.x - X);
    if (all(greaterThanEqual(s, vec4(0.0))) || all(lessThanEqual(s, vec4(0.0)))) return true;
  }
  return false;
}
`,TERRAIN_LAND=`
    #include <map_fragment>
    vec2 P = vec2(vWPos.x, -vWPos.z);                 // map coords (east, north)
    if (inPits(P) || (vCollar < 0.5 && inHeroBox(P)) || inCanal(P, vWPos.y)) discard;      // (dry excavations: their own pit mesh, terrain-edits.js; dug canals: canal-cut.js)
    float camDist = length(vWPos - cameraPosition);
    vec2 dPx = dFdx(P), dPy = dFdy(P);
    float px = max(length(abs(dPx) + abs(dPy)), 1e-3);          // metres per screen pixel here
    float pxA = sqrt(max(abs(dPx.x * dPy.y - dPx.y * dPy.x), 1e-6));                // side of the square with the area of a pixel (flat views: much less than px)
    vec4 msk = texture2D(uMask, vGroupUv * uMaskXf.xy + uMaskXf.zw);
    // The 10 m picture can put a river on both sides of a bank cut from the 20 m surface.
    float waterF = mix(smoothstep(0.25, 0.65, msk.r), step(vCollar, -1.5),
                       step(vCollar, -0.5) * (1.0 - smoothstep(320.0, 760.0, camDist)));
    float bank = smoothstep(0.05, 0.3, msk.r) * (1.0 - smoothstep(0.55, 0.9, msk.r));   // thin edge band
    vec4 cropS4 = texture2D(uCrop, vGroupUv);
    vec3 cropS = cropS4.rgb;                         // R rice (surface.py), G paved, B town density (urban.py)
    float hillF = smoothstep(10.0, 28.0, vWPos.y / uExag) * (1.0 - waterF);
    float builtK = smoothstep(0.1, 0.5, max(cropS.g, cropS.b));            // built-up ground (temples, towns): no bare granite there

    // soft noise in five sizes, looked up once and shared by all kinds of ground; the small ones go before the screen can't show them any more
    float n62 = vnoise(P / 62.0 + 40.0), n21 = vnoise(P / 21.0), n7 = vnoise(P / 6.7 + 5.0), n2 = vnoise(P / 1.9 + 11.0), n06 = vnoise(P / 0.55 + 3.0);
    vec4 seen = 1.0 - smoothstep(vec4(0.2), vec4(0.5), sqrt(px * pxA) / vec4(21.0, 6.7, 1.9, 0.55)), nf = 0.5 + (vec4(n21, n7, n2, n06) - 0.5) * seen;
    n21 = nf.x; n7 = nf.y; n2 = nf.z; n06 = nf.w;

    // What the ground is here: the fourth channel of the land picture (scripts/land_map.py), read from the four texels around the
    // point, so the borders are smooth lines and not the squares of the picture. Shares of the kinds; for fields the direction of
    // the strips, how they are (0 cut or bare, 1 under water, 2 with a crop) and the line where two directions meet.
    float coded = 0.0, kField = 0.0, fKind = 2.0, fLine = 0.0; int fStep = int(uField.z);
    vec4 kA = vec4(0.0), kB = vec4(0.0);             // trees, scrub, open ground, bare ground and sand; houses, reeds, boulders, granite
    vec3 tone = diffuseColor.rgb;                    // the picture without its squares
    #ifdef USE_MAP
      diffuseColor.a = 1.0;
      tone = textureLod(map, vMapUv, log2(max(23.0 / uTexelM, 1.0))).rgb;
      #ifdef LAND_PHOTO                              // (a streamed photograph has no codes: read from its colours)
      {
        photoClouds(P, diffuseColor.rgb); photoClouds(P, tone);
        vec3 c = diffuseColor.rgb;
        kField = smoothstep(0.35, 0.85, cropS.r);
        kA.x = smoothstep(0.0, 0.035, c.g - max(c.r, c.b) * 0.95) * (1.0 - smoothstep(0.05, 0.09, dot(c, LUMA))) * (1.0 - kField);
        kA.z = 1.0 - kField - kA.x;
      }
      #else
      {
        coded = 1.0;
        ivec2 tm = textureSize(map, 0) - 1;
        float wob = 1.0 - smoothstep(4.0, 12.0, pxA);                                // (borders wander a little, and are ragged near by)
        vec2 tq = vMapUv * vec2(tm + 1) - 0.5 + ((vec2(vnoise(P / 9.0), vnoise(P / 9.0 + 31.7)) - 0.5) * 0.5 + (n2 - 0.5) * vec2(0.30, -0.24)) * wob;
        vec2 t0 = floor(tq), tf = tq - t0; ivec2 ti = ivec2(t0);
        ivec4 cc = ivec4(vec4(texelFetch(map, clamp(ti, ivec2(0), tm), 0).a, texelFetch(map, clamp(ti + ivec2(1, 0), ivec2(0), tm), 0).a,
                              texelFetch(map, clamp(ti + ivec2(0, 1), ivec2(0), tm), 0).a, texelFetch(map, clamp(ti + 1, ivec2(0), tm), 0).a) * 255.0 + 0.5);
        ivec4 st = ivec4(stepOf(cc.x), stepOf(cc.y), stepOf(cc.z), stepOf(cc.w));
        vec4 cw = vec4((1.0 - tf.x) * (1.0 - tf.y), tf.x * (1.0 - tf.y), (1.0 - tf.x) * tf.y, tf.x * tf.y), fw = cw * vec4(greaterThanEqual(st, ivec4(0)));
        float m = max(max(fw.x, fw.y), max(fw.z, fw.w)), e = 0.5 * clamp(1.4 * pxA / uTexelM, 0.05, 1.0);
        kField = dot(fw, vec4(1.0));
        if (m > 0.0) {
          int c = fw.x >= m ? cc.x : fw.y >= m ? cc.y : fw.z >= m ? cc.z : cc.w;
          fStep = stepOf(c); fKind = kindOf(c);
          vec4 ow = fw * vec4(notEqual(st, ivec4(fStep)));
          if (dot(ow, vec4(1.0)) > 0.0) {                                             // two directions meet: a smooth border, from the sixteen texels around
            float mo = max(max(ow.x, ow.y), max(ow.z, ow.w)), s1 = 1e-4, s2 = 0.0;
            int c2 = ow.x >= mo ? cc.x : ow.y >= mo ? cc.y : ow.z >= mo ? cc.z : cc.w, step2 = stepOf(c2);
            vec2 g = 1.0 - tf; vec4 bx = vec4(g.x * g.x * g.x, 4.0 - 6.0 * tf.x * tf.x + 3.0 * tf.x * tf.x * tf.x, 4.0 - 6.0 * g.x * g.x + 3.0 * g.x * g.x * g.x, tf.x * tf.x * tf.x),
              by = vec4(g.y * g.y * g.y, 4.0 - 6.0 * tf.y * tf.y + 3.0 * tf.y * tf.y * tf.y, 4.0 - 6.0 * g.y * g.y + 3.0 * g.y * g.y * g.y, tf.y * tf.y * tf.y);
            for (int q = 0; q < 16; q++) {
              ivec2 o = ivec2(q & 3, q >> 2);
              int k = stepOf(int(texelFetch(map, clamp(ti + o - 1, ivec2(0), tm), 0).a * 255.0 + 0.5));
              if (k == fStep) s1 += bx[o.x] * by[o.y]; else if (k == step2) s2 += bx[o.x] * by[o.y];
            }
            if (s2 > s1) { fStep = step2; fKind = kindOf(c2); }
            fLine = 1.0 - smoothstep(0.08, 0.08 + max(0.10, pxA / uTexelM), abs(s1 - s2) / (s1 + s2));
          }
        }
        const ivec4 KA = ivec4(240, 242, 244, 246), KB = ivec4(248, 250, 251, 252);
        kA = cw.x * vec4(equal(cc.xxxx, KA)) + cw.y * vec4(equal(cc.yyyy, KA)) + cw.z * vec4(equal(cc.zzzz, KA)) + cw.w * vec4(equal(cc.wwww, KA));
        kB = cw.x * vec4(equal(cc.xxxx, KB)) + cw.y * vec4(equal(cc.yyyy, KB)) + cw.z * vec4(equal(cc.zzzz, KB)) + cw.w * vec4(equal(cc.wwww, KB));
        kB.w += ((n21 - 0.5) * 3.4 + (n7 - 0.5) * 2.0) * kB.w * (1.0 - kB.w);          // (rock ends raggedly)
        kA = smoothstep(vec4(0.5 - e), vec4(0.5 + e), kA); kB = smoothstep(vec4(0.5 - e), vec4(0.5 + e), kB); kField = smoothstep(0.5 - e, 0.5 + e, kField);
        float s = kField + dot(kA + kB, vec4(1.0));
        kA.z += max(1.0 - s, 0.0); s = 1.0 / max(s, 1.0);                         // (where three kinds meet: grass)
        kField *= s; kA *= s; kB *= s;
      }
      #endif
    #endif
    float L = max(dot(tone, LUMA), 1e-3), out01 = mtOutside(P);                     // out01: beyond the province (the map has no houses of its own there)

    // The fields of the lowland: blocks between ditches and field tracks, cut into long strips and those into plots (the same
    // layout as surface.js fieldPatch). Each plot has one colour, that of the satellite picture in its middle, and is drawn as what
    // it is: under water, sown, green, ripe, cut, burnt. Far out the picture itself takes over.
    // Round the hills (ruộng trên) the same in small: patches of 170 m that lie this way or that, bent with the lie of the land.
    float lawnK = smoothstep(0.7, 0.95, cropS4.a), earthK = 1.0 - smoothstep(0.3, 0.55, cropS4.a);   // A: mapped land use
    float fieldK = kField * (1.0 - smoothstep(0.15, 0.5, cropS.g) * coded) * uRice * (1.0 - waterF);
    float paddyWet = 0.0, riceStage = 0.5, riceBund = 0.0, riceBurnt = 0.0;
    bool upper = fStep > 59; vec2 bent = vec2(0.0);
    float fa = upper ? 0.47 : float(fStep) * 0.05235987756, ca = cos(fa), sa = sin(fa);
    if (upper) {
      bent = (vec2(vnoise(P / 150.0 + 3.0), vnoise(P / 130.0 + 57.0)) - 0.5) * vec2(66.0, 58.0);
      if (cellHash(ivec2(floor((vec2(P.x * ca + P.y * sa, P.y * ca - P.x * sa) + bent) / 170.0)) + ivec2(71, 23)) < 0.5) { float h = ca; ca = -sa; sa = h; bent = vec2(bent.y, -bent.x); }
    }
    // size of a pixel along the strips and across them: a line that runs away from the viewer stays sharp to the horizon
    float pu = max(length(vec2(dPx.x * ca + dPx.y * sa, dPy.x * ca + dPy.y * sa)), 1e-3), pv = max(length(vec2(dPx.y * ca - dPx.x * sa, dPy.y * ca - dPy.x * sa)), 1e-3);
    float riceCover = fieldK * (1.0 - smoothstep(0.30, 0.85, upper ? max(pu, pv) / 40.0 : max(pv / 38.0, pu / 420.0)));
    if (riceCover > 0.01) {
      vec2 f0 = vec2(P.x * ca + P.y * sa, -P.x * sa + P.y * ca);                 // along the strips, across them
      vec2 fw = f0 + (upper ? bent : vec2(6.0 * sin(f0.y / 410.0 + 1.3) + 2.5 * sin(f0.y / 157.0), 5.0 * sin(f0.x / 530.0 + 0.4) + 2.0 * sin(f0.x / 190.0)));
      vec2 SB = upper ? vec2(170.0) : uField.xy, bI = floor(fw / SB), bl = fw - bI * SB;
      ivec2 bS = ivec2(bI) + ivec2(7, -5) * fStep;
      float nS = floor(SB.y / ((upper ? 20.0 : 24.0) + (upper ? 22.0 : 34.0) * cellHash(bS + ivec2(17, -5))) + 0.5), sw = SB.y / nS;
      float k = min(floor(bl.y / sw), nS - 1.0), s0 = stripSide(bS, k, nS, sw), s1 = stripSide(bS, k + 1.0, nS, sw), up = bl.y >= s1 ? 1.0 : 0.0;
      if (bl.y < s0 || up > 0.5) { k += up * 2.0 - 1.0; float s2 = stripSide(bS, k + up, nS, sw); if (up > 0.5) { s0 = s1; s1 = s2; } else { s1 = s0; s0 = s2; } }
      float pl = SB.x / ((upper ? 2.0 : 1.0) + floor(cellHash(ivec2(bS.x * 11 + int(k) * 3, bS.y * 17 + 5)) * 3.999)), pp = floor(bl.x / pl);
      float la = bl.y - s0, lb = bl.x - pp * pl, wa = s1 - s0;                       // m from the plot's corner, across and along
      float eV = min(la, wa - la), eU = min(lb, pl - lb);
      vec2 eB = min(bl, SB - bl);                                                  // m from the block's ends and sides
      float hf = cellHash(ivec2(bS.x * 13 + int(k), bS.y * 13 + int(pp) * 7 + 3)), hg = fract(hf * 91.7), soft = 0.0;
      vec3 pc = tone;
      #ifdef USE_MAP
        vec2 dc = vec2((pp + 0.5) * pl - bl.x, s0 + 0.5 * wa - bl.y);
        vec2 uvM = 1.0 / (vec2(textureSize(map, 0)) * uTexelM), cu = vMapUv + vec2(dc.x * ca - dc.y * sa, dc.x * sa + dc.y * ca) * uvM;
        vec2 in01 = min(vMapUv, 1.0 - vMapUv) / uvM;                              // (at the picture's edge the colour right here)
        pc = mix(tone, textureLod(map, clamp(cu, 0.0, 1.0), log2(max(22.0 / uTexelM, 1.0))).rgb, smoothstep(0.0, 260.0, min(in01.x, in01.y)));
        #ifndef LAND_PHOTO                             // (a plot is one thing all over: what it is in its middle)
          if (all(equal(cu, clamp(cu, 0.0, 0.9999)))) { int k = int(texelFetch(map, ivec2(cu * vec2(textureSize(map, 0))), 0).a * 255.0 + 0.5); if (stepOf(k) == fStep) fKind = kindOf(k); }
        #endif
        soft = max(1.0 - smoothstep(0.0, 0.75 * pv, eV), 1.0 - smoothstep(0.0, 0.75 * pu, eU)) * smoothstep(0.8, 2.0, pxA);       // (edges of plots without stairs)
      #endif
      float Lp = max(dot(pc, LUMA), 1e-3), gr = pc.g / max(pc.r, 1e-3), stage = fKind > 1.5
        ? clamp((gr > 2.0 ? mix(0.60, 0.30, smoothstep(0.13, 0.22, Lp)) : gr > 1.32 ? 0.73 : 0.85) + (hf - 0.5) * 0.09, 0.2, 0.90)
        : fKind > 0.5 ? (hf < 0.6 ? 0.04 : 0.13) : Lp < 0.052 ? 0.93 : 0.945 + 0.04 * hf;
      bool wet = stage < 0.18, cut = stage >= 0.92, burnt = cut && stage < 0.94;
      bool grown = fKind > 1.5;                                            // (rice of one polder is sown some days apart)
      pc *= 1.0 + (hg - 0.5) * (grown ? 0.50 : 0.30);
      if (grown) pc *= hf < 0.09 ? vec3(1.75, 1.22, 0.95) : hf < 0.17 ? vec3(0.66, 0.74, 0.90) : hf > 0.93 ? vec3(1.32, 1.18, 1.30) : vec3(1.0);      // (some a week ahead or behind, some of another kind of rice)
      pc = mix(pc, pc * vec3(1.24, 1.0, 0.70), (fract(hf * 37.3) - 0.35) * (grown ? 0.95 : 0.62));          // each plot its own green or straw
      float lv = min(1.0, 2.6 / max(pv, 1.0)), lu = min(1.0, 2.6 / max(pu, 1.0));           // thin lines fade to their share far away
      float wob1 = 0.75 + 0.5 * n2;                                      // (bunds are heaped up by hand: never quite even)
      float bund = max((1.0 - smoothstep(0.32 * wob1, 0.62 * wob1 + pv, eV)) * lv, (1.0 - smoothstep(0.30 * wob1, 0.58 * wob1 + pu, eU)) * lu);
      // blocks: along their sides a track (half of them with a strip of concrete), at their ends a ditch between two banks
      float ditch = upper ? 0.0 : (1.0 - smoothstep(0.9, 1.3 + pu * 0.7, eB.x)) * min(1.0, 2.4 / max(pu, 1.0));
      vec4 dw = upper ? vec4(0.6, 1.1, 0.6, 1.1) : vec4(1.5, 2.1, 2.8, 3.5);
      float dyke = max((1.0 - smoothstep(dw.x, dw.y + pv, eB.y)) * min(1.0, 1.7 * dw.y / max(pv, 1.0)), (1.0 - smoothstep(dw.z, dw.w + pu, eB.x)) * min(1.0, 1.4 * dw.w / max(pu, 1.0)));
      dyke = max(dyke, fLine * min(1.0, 4.0 / max(pxA, 1.0)));
      float path = step(cellHash(ivec2(bS.x, int(floor(fw.y / SB.y + 0.5)) * 3 + fStep)), 0.55) * (1.0 - smoothstep(0.45, 0.55 + pv, eB.y)) * lv;

      // one soft noise that lies along the strip: wind waves on standing rice, lines of straw on a cut field, what the fire has left
      float grow = n62 * 0.30 + n21 * 0.40 + n7 * 0.30, rough = n7 * 0.55 + n2 * 0.45, swath = fract(la / 2.6 + hf * 5.0), laneVis = 1.0 - smoothstep(0.45, 1.1, pv);
      float along = vnoise(burnt ? vec2(la * 0.55, lb / 9.0) : cut ? vec2(la * 1.3, lb / 3.5) : vec2(dot(P, vec2(0.8, 0.6)) * 0.022 - uTime * 0.3, dot(P, vec2(-0.6, 0.8)) * 0.007));
      vec3 crop;
      if (cut) {
        // rows of cut stubble (gốc rạ) with lines of straw left by the combine harvester along the field, its bouts and wheel tracks;
        // some fields already sprouting green again (lúa chét), some burnt black with grey ash
        float hill = (0.5 + 0.5 * sin(la * 25.13)) * (0.5 + 0.5 * sin(lb * 25.13)), hillVis = 1.0 - smoothstep(0.025, 0.07, px);      // 25 cm stubble hills (no moiré further out)
        vec3 t = mix(pc, vec3(0.27, 0.21, 0.095) * Lp / 0.2145, 0.35);
        float straw = smoothstep(0.66, 0.72, swath) * (1.0 - smoothstep(0.84, 0.92, swath)) * smoothstep(0.25, 0.6, along) * (0.55 + 0.45 * n06);      // broken, clumpy
        crop = t * mix(0.55, 0.88 + 0.3 * rough, mix(0.80, 0.25 + 0.75 * hill, hillVis));
        crop = mix(crop, min(t * 1.55 + 0.03, vec3(0.62)) * (0.85 + 0.3 * rough), mix(0.1, straw, laneVis));
        crop *= 1.0 - 0.18 * (1.0 - smoothstep(0.0, 0.08, abs(fract(la / 2.6 + 0.31) - 0.5) - 0.42)) * (1.0 - straw) * laneVis;
        crop *= 1.0 + 0.15 * (smoothstep(0.45, 0.55, abs(fract(la / 10.4 + hf) - 0.5) * 2.0) - 0.5) * (1.0 - smoothstep(1.8, 4.5, pv));      // stubble laid one way, then the other
        if (!burnt && hg < 0.21) crop = mix(crop, vec3(0.10, 0.21, 0.03) * (0.8 + 0.4 * rough), 0.25 + 0.4 * smoothstep(0.3, 0.8, n7));
        if (burnt) {
          float left = smoothstep(0.42, 0.62, along * 0.6 + n21 * 0.4);
          vec3 black = mix(vec3(0.040, 0.036, 0.031), vec3(0.17, 0.165, 0.155), smoothstep(0.55, 0.85, n2 * 0.5 + n06 * 0.5) * 0.45) * (0.85 + 0.3 * rough);
          crop = mix(black, t * 0.75, left * 0.72);
          riceBurnt = 1.0 - 0.7 * left;
        }
      } else {
        float rowVis = 1.0 - smoothstep(0.08, 0.2, pu), rows = 0.5 + 0.5 * sin(lb * 13.9626);      // 45 cm rows across the field need 2+ pixels (no moiré)
        if (wet) {                                                 // under water: brown, smooth, clods and the seedlings' first green
          vec3 mud = mix(vec3(0.104, 0.102, 0.064), pc, 0.30) * (0.84 + 0.32 * grow);
          crop = mix(mud, mud * 0.62, smoothstep(0.62, 0.80, rough) * (1.0 - smoothstep(0.6, 2.0, px)) * 0.6);
          if (stage >= 0.08) crop = mix(mud, vec3(0.132, 0.280, 0.032), (0.30 + 0.35 * rows * rowVis) * (0.6 + 0.8 * smoothstep(0.3, 0.7, grow)));
        } else {
          vec3 pal = stage < 0.45 ? vec3(0.175, 0.35, 0.04) : stage < 0.68 ? vec3(0.088, 0.21, 0.024) : stage < 0.80 ? vec3(0.16, 0.28, 0.03) : vec3(0.40, 0.305, 0.085);
          crop = mix(pc, pal * Lp / dot(pal, LUMA), 0.30) * (0.80 + 0.40 * grow + (rows - 0.5) * 0.22 * rowVis * step(stage, 0.45)) * (1.0 + (n2 - 0.5) * 0.26);
          crop *= mix(vec3(1.0), vec3(1.16, 1.0, 0.74), (n7 - 0.35) * 0.45);                    // uneven ripening
          // narrow lanes along the strip where the farmer walks to spray and spread; wind waves
          float lw = 7.0 + 4.0 * hf, lane0 = abs(fract((la + (n21 - 0.5) * 1.6 + (n7 - 0.5) * 0.45) / lw + hg) - 0.5) * lw;
          crop *= 1.0 - 0.16 * smoothstep(0.38, 0.72, grow) * (1.0 - smoothstep(0.10, 0.28 + pv * 0.6, lane0)) * (1.0 - smoothstep(0.08, 0.42, pv));
          crop *= 1.0 + (along - 0.5) * mix(0.24, 0.10, smoothstep(0.8, 3.0, pxA));
        }
      }
      crop = mix(crop, tone, soft);
      // bunds: grass and weeds; dykes: darker grass, some with a concrete footpath; ditches: brown water
      vec3 bundC = BUND_COLOUR(n7, n21, n2) * clamp(0.55 + 0.45 * Lp / 0.13, 0.6, 1.25);
      crop = mix(crop, bundC, max(bund * 0.9, dyke * 0.95));
      crop = mix(crop, mix(vec3(0.42, 0.41, 0.38), vec3(0.30, 0.235, 0.150), step(0.6, cellHash(bS))) * (0.85 + 0.2 * n06), path * 0.9);
      crop = mix(crop, vec3(0.178, 0.150, 0.088) * (0.80 + 0.40 * n7), ditch * 0.92);
      diffuseColor.rgb = mix(diffuseColor.rgb, crop, riceCover);
      paddyWet = riceCover * max((wet ? 1.0 : 0.0) * (1.0 - max(bund, dyke)), 0.45 * ditch);      // (its banks and their grass stand in the way of the sky)
      riceStage = stage; riceBund = max(max(bund, dyke), ditch);
    }

    // The ground between the fields, by kind, where the picture's 10 m squares would show: grass, weeds and earth in patches as
    // green as the picture is there; sand; reeds; granite; near by the floor under the map's trees, further out their crowns (a
    // picture of a wood from above, TERRAIN_PHOTO); beyond the province the roofs of its villages.
    float woodK = 0.0, villK = 0.0, floorK = 0.0, stonyK = 0.0, rockW = 0.0;                    // shares of land that brings its own photographs
    float farK = max(smoothstep(150.0, 480.0, camDist), 0.85 * out01);                          // crowns of the lower trees, not the ground under them
    #ifdef LAND_PHOTO
      float nearLand = (1.0 - fieldK) * (1.0 - waterF) * (1.0 - smoothstep(300.0, 900.0, camDist)) * max(hillF, kA.x);
    #else
      float nearLand = coded * (1.0 - fieldK) * (1.0 - waterF) * (1.0 - smoothstep(8.0, 20.0, pxA));
    #endif
    if (nearLand > 0.01) {
      float green = clamp((tone.g - max(tone.r, tone.b)) / max(tone.g, 1e-3) * 1.9, 0.0, 1.0);
      float q = smoothstep(0.18, 0.82, n21 * 0.42 + n7 * 0.36 + n2 * 0.22), w = 0.07 + 0.02 * pxA, ln = n7 * 0.6 + n2 * 0.4, fine = n2 * 0.6 + n06 * 0.4;
      vec3 lush = mix(vec3(0.085, 0.150, 0.034), vec3(0.082, 0.116, 0.034), hillF), dryG = mix(vec3(0.172, 0.176, 0.066), vec3(0.176, 0.172, 0.072), hillF);
      vec3 soil = mix(mix(vec3(0.255, 0.195, 0.120), vec3(0.215, 0.150, 0.092), n21), mix(vec3(0.240, 0.178, 0.112), vec3(0.190, 0.122, 0.074), n21), hillF);
      green = min(green + 0.14 * hillF, 1.0);
      vec3 mean = mix(mix(dryG, soil, 0.34), lush, green);
      vec3 open = mix(mix(lush, dryG, smoothstep(green - w, green + w, q)), soil, smoothstep(-w, w, q - (green + (1.0 - green) * 0.66)));
      open *= (0.70 + 0.60 * fine) * clamp(L / dot(mean, LUMA), 0.72, 1.45) * mix(vec3(1.0), (tone / L) / (mean / dot(mean, LUMA)), 0.45);
      vec3 sand = mix(vec3(0.42, 0.355, 0.235), vec3(0.33, 0.265, 0.165), smoothstep(0.3, 0.7, n21)) * (0.80 + 0.40 * fine) * clamp(L / 0.30, 0.65, 1.1);
      vec3 land = mix(open, mix(sand, open, green * 0.8), kA.w);                                       // sand banks and building ground
      vec3 reed = mix(vec3(0.110, 0.165, 0.045), vec3(0.200, 0.190, 0.085), smoothstep(0.35, 0.7, n7)) * (0.70 + 0.55 * n2) * clamp(L / 0.13, 0.7, 1.3);
      land = mix(land, mix(reed, vec3(0.060, 0.066, 0.040), smoothstep(0.66, 0.74, n21 * 0.7 + n7 * 0.3) * 0.8), kB.y);      // dark pools between them
      // the floor under the trees: a delta garden (leaf litter, trodden earth, grass) or a wood on the hills (fallen leaves, seedlings)
      vec3 under = mix(mix(vec3(0.100, 0.135, 0.045), vec3(0.165, 0.128, 0.080), smoothstep(0.42, 0.72, ln)),
                       mix(vec3(0.070, 0.102, 0.030), vec3(0.118, 0.090, 0.054), smoothstep(0.40, 0.66, ln)), hillF) * (0.72 + 0.56 * fine);
      vec3 wood = mix(under, mix(tone, vec3(0.052, 0.098, 0.022) * L / 0.083, 0.45) * mix(0.74, 1.0, max(out01, smoothstep(4200.0, 6500.0, camDist))), farK);
      float bush = smoothstep(0.45, 0.62, ln * 0.55 + n21 * 0.45), trees = kA.x + kB.z + kA.y * bush;
      land = mix(land, wood, trees);
      vec3 garden = mix(open * 0.85, wood, bush * 0.85);
      land = mix(land, mix(mix(open, tone, 0.5), mix(garden, tone, 0.5), out01), kB.x);
      // granite, and what grows in its hollows and joints: dry grass, ferns, bushes
      float stone = smoothstep(0.35, 0.35 + 0.10 + 0.012 * pxA, n21 * 0.46 + n7 * 0.34 + n2 * 0.20);
      land = mix(land, mix(mix(open, wood, bush) * 0.80, graniteColour(n21, n7, fine) * vec3(0.86, 0.88, 0.89) * (0.72 + 0.40 * ln) * clamp(0.6 + 0.4 * L / 0.17, 0.75, 1.15), stone), kB.w);
      diffuseColor.rgb = mix(diffuseColor.rgb, land, nearLand);
      woodK = nearLand * trees * farK; villK = nearLand * kB.x * out01; rockW = nearLand * kB.w * stone * (1.0 - builtK);
      floorK = nearLand * trees * (1.0 - farK) * mix(0.55, 1.0, hillF);
      stonyK = nearLand * (kB.z * smoothstep(0.35, 0.6, ln) * (1.0 - farK) + hillF * kA.z * smoothstep(0.45, 0.7, q) * 0.7);
    }
    // woods far out: crowns in the sun, not the shadows between them that make the picture so dark
    diffuseColor.rgb = mix(diffuseColor.rgb, max(diffuseColor.rgb, vec3(0.046, 0.086, 0.021)), kA.x * (1.0 - nearLand) * (1.0 - waterF));
    // where the picture itself is shown: a little unevenness over its squares
    diffuseColor.rgb *= 1.0 + uDetail * ((n21 - 0.5) * 0.7 + (n7 - 0.5) * 0.8) * (1.0 - waterF) * (1.0 - riceCover) * (1.0 - nearLand);

    // Towns: unpaved ground (empty lots, gardens; parks: mown lawn; building sites: bare) and paved ground: plots of old cast concrete,
    // trodden earth between them, weeds in the seams. The satellite colour is only a hint: its roof prints and shadows would lie on
    // the ground under the 3D houses.
    float paved = cropS.g * (1.0 - waterF) * (1.0 - fieldK) * (1.0 - hillF * 0.85), townK = smoothstep(0.15, 0.7, cropS.b);
    float lotK = max(townK * (1.0 - smoothstep(0.0, 0.5, paved)) * (1.0 - hillF), max(lawnK, earthK)) * (1.0 - waterF) * (1.0 - fieldK) * mix(max(0.6, lawnK * 0.95), 1.0, smoothstep(3.0, 10.0, uTexelM));
    float concK = 0.0, screedK = 0.0, weedK = 0.0, bedK = 0.0, castK = 0.0, paveK = smoothstep(0.0, 0.6, paved);
    if (max(lotK, paved) > 0.01) {
      vec3 sat = diffuseColor.rgb;
      float ln = n21 * 0.5 + n7 * 0.5, satL = dot(sat, LUMA), nearG = 1.0 - smoothstep(1.2, 4.0, px), vegS = smoothstep(0.004, 0.03, sat.g - 0.5 * (sat.r + sat.b));
      float dry = mix(mix(smoothstep(0.45, 0.80, ln), 0.05 + 0.55 * smoothstep(0.47, 0.72, n7 * 0.42 + n21 * 0.33 + n62 * 0.25), lawnK), 1.0, earthK);
      dry *= 1.0 - vegS * (1.0 - earthK) * 0.85 * (1.0 - lawnK);
      vec3 lotC = mix(mix(vec3(0.115, 0.15, 0.06), mix(vec3(0.088, 0.150, 0.042), vec3(0.142, 0.182, 0.060), ln * 0.6 + n2 * 0.4) * (0.80 + 0.40 * n21) * mix(vec3(1.0), vec3(0.60, 0.74, 0.62), smoothstep(0.58, 0.70, n2 * 0.55 + n7 * 0.45)), lawnK), mix(vec3(0.2, 0.17, 0.11), vec3(0.232, 0.203, 0.100), lawnK), dry);
      lotC *= (0.80 + 0.40 * (n2 * 0.5 + n06 * 0.5)) * clamp(satL / 0.1, 0.85, 1.12);
      // between the houses every piece of ground has an owner and a use: weeds, trodden earth, broken brick and sand that wait for a
      // builder, beds of vegetables; people walk along their edges
      float ownK = lotK * (1.0 - max(lawnK, earthK)) * smoothstep(0.02, 0.15, cropS.b) * (1.0 - smoothstep(0.6, 2.4, pxA));
      if (ownK > 0.01) {
        const vec2 SL = vec2(15.0, 23.0);
        vec2 q = vec2(P.x * 0.93 + P.y * 0.3676, P.y * 0.93 - P.x * 0.3676) + (vec2(n21, n62) - 0.5) * vec2(9.0, 16.0), li = floor(q / SL), lf = q - li * SL;
        float core = smoothstep(0.85, 1.0, cropS.b), use = cellHash(ivec2(li) + ivec2(311, 97)) + 0.24 * (0.5 - vegS); use = mix(0.05 + 0.95 * use, 0.12 + 0.88 * use, core);
        float grit = n2 * 0.5 + n06 * 0.5, lane = min(min(lf.x, SL.x - lf.x), min(lf.y, SL.y - lf.y)) + (n2 - 0.5) * 1.6;
        vec3 clay = mix(vec3(0.275, 0.212, 0.142), vec3(0.188, 0.141, 0.093), smoothstep(0.35, 0.75, n7)) * (0.80 + 0.40 * grit), c;
        if (use < 0.20) {                                                          // beds 1 m wide, a furrow between them; what grows differs from bed to bed, some are just dug
          float bx = lf.x / 1.5, bi = floor(bx), g = cellHash(ivec2(li) * ivec2(29, 7) + ivec2(int(bi), 5)), bv = 1.0 - smoothstep(0.35, 1.1, px);
          bedK = (1.0 - smoothstep(0.27, 0.36, abs(bx - bi - 0.5))) * smoothstep(0.7, 1.1, lane);
          vec3 leaf = g < 0.30 ? vec3(0.150, 0.270, 0.048) : g < 0.62 ? vec3(0.066, 0.135, 0.034) : vec3(0.098, 0.180, 0.058);
          float up = g < 0.80 ? smoothstep(0.30, 0.62, 0.45 + 0.35 * cos(bx * 25.1327) * bv + (grit - 0.5) * 0.9) : 0.0;
          c = mix(mix(clay * 0.8, vec3(0.112, 0.083, 0.055) * (0.75 + 0.5 * grit), bedK), leaf * (0.65 + 0.7 * n06), bedK * up); bedK *= up * ownK;
        } else if (use > 0.88) {
          float heap = smoothstep(0.30, 0.55, n7 * 0.6 + n2 * 0.4);
          c = mix(clay, (grit > 0.60 ? vec3(0.330, 0.158, 0.100) : grit < 0.38 ? vec3(0.330, 0.312, 0.275) : vec3(0.385, 0.322, 0.215)) * (0.75 + 0.5 * n06), heap); stonyK = max(stonyK, heap * ownK);
        } else if (cellHash(ivec2(li) + ivec2(53, 881)) < 0.24 * core) {                    // a yard of cast cement, broken at its edges
          float slab = smoothstep(0.0, 0.08, n21 * 0.40 + n7 * 0.34 + n2 * 0.18 + n06 * 0.08 - 0.40); castK = slab * ownK;
          c = mix(clay, vec3(0.362, 0.322, 0.254) * (0.76 + 0.40 * n7), slab);
        } else {
          vec3 herbs = mix(vec3(0.082, 0.140, 0.034), vec3(0.150, 0.170, 0.062), n7) * (0.66 + 0.68 * grit);
          c = mix(herbs, clay, smoothstep(0.40, 0.56, (use - 0.72) * 0.7 + n21 * 0.25 + n7 * 0.35 + n2 * 0.25));
        }
        lotC = mix(lotC, mix(clay * 1.06, c, smoothstep(0.30, 0.95, lane)) * clamp(satL / 0.1, 0.9, 1.1), ownK);
      }
      sat = mix(min(sat, lotC * 1.5 + 0.015), lotC, lotK * 0.8);          // (bright rubble / sheeting blots in the photo)
      diffuseColor.rgb = mix(diffuseColor.rgb, sat, step(0.01, lotK));
      float seam = n21 * 0.42 + n7 * 0.36 + n2 * 0.15 + n06 * 0.07 - mix(0.60, mix(0.47, 0.33, smoothstep(0.80, 1.0, cropS.b)), townK), sw = max(0.012, px * 0.06);      // > 0: cast
      concK = mix(mix(0.22, mix(0.58, 0.90, smoothstep(0.80, 1.0, cropS.b)), townK), smoothstep(-sw, sw, seam), nearG);
      vec2 pq = vec2(P.x * 0.93 + P.y * 0.3676, P.y * 0.93 - P.x * 0.3676) + (vec2(n62, n21) - 0.5) * 5.0; float plot = cellHash(ivec2(floor(pq / vec2(6.5, 14.0))) + ivec2(17, 401));
      screedK = concK * smoothstep(0.52, 0.56, n62);
      vec3 concrete = mix(vec3(0.360, 0.328, 0.272) * mix(1.0, 0.76 + 0.40 * plot, townK), vec3(0.290, 0.168, 0.118), step(0.90, plot) * townK * 0.8) * (0.80 + 0.30 * n7) * mix(1.0, 0.62, smoothstep(0.62, 0.85, n21 * 0.7 + n2 * 0.3));      // darker where water stands
      vec3 earth = mix(vec3(0.285, 0.222, 0.150), vec3(0.200, 0.152, 0.100), smoothstep(0.35, 0.75, n7)) * (0.86 + 0.28 * n2);
      weedK = max(nearG * exp(-seam * seam / 0.0009) * smoothstep(0.42, 0.66, n2) * 0.9,
                  (1.0 - concK) * smoothstep(0.34, 0.74, n21 * 0.46 + n7 * 0.36 + n2 * 0.18 + 0.14 * (1.0 - townK) + 0.30 * smoothstep(0.01, 0.15, msk.r)));      // (grass on the trodden earth, thinning out softly)
      vec3 groundC = mix(earth, concrete, concK) * (1.0 - 0.26 * exp(-seam * seam / 0.0002) * nearG);
      groundC = mix(groundC, vec3(0.105, 0.150, 0.045) * (0.8 + 0.5 * n2), weedK * 0.85);
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(groundC, diffuseColor.rgb, 0.12), paveK * mix(0.45, 1.0, 1.0 - smoothstep(800.0, 4000.0, camDist)));
      concK *= paveK; screedK = max(screedK * paveK, castK);
    }
`,LAYER_GLSL=`
uniform vec3 uCoverK;      // plants shown (0..1), distance over which they thin out (ground-cover.js)
void layerTap(int i, vec2 p, vec2 gx, vec2 gy, float px, float patches, float w, inout vec3 col, inout vec3 mean, inout vec2 nrm) {
  // sizes grow with the distance in steps of 1.4, each step turned by another angle; a soft noise (patches, 0..2) moves the change from one
  // to the next, so that no two neighbouring yards show the same picture. A wood, a village (i > 10): one size only, the second time
  // mirrored so that their shadows still fall north-east.
  float tile = uGroundTile[i], l = float(i); bool top = i > 10;
  float e = top ? 0.0 : 2.0 * log2(max(px * 118.0 / tile, 1.0)) + patches, n = floor(e), f = top ? smoothstep(0.84, 1.16, patches) : smoothstep(0.25, 0.75, e - n);
  vec2 a = n * 2.4 + vec2(0.0, 2.4), c = cos(a), s = sin(a), t = tile * exp2(max(vec2(n - 1.0, n), 0.0) * 0.5);
  mat2 R1 = mat2(c.x, s.x, -s.x, c.x), R2 = top ? mat2(0.0, 1.0, 1.0, 0.0) : mat2(c.y, s.y, -s.y, c.y);
  vec2 u1 = R1 * p / t.x + n * 0.37, u2 = R2 * p / t.y + n * 0.37 + 0.37, g1x = R1 * gx / t.x, g1y = R1 * gy / t.x, g2x = R2 * gx / t.y, g2y = R2 * gy / t.y;
  col += w * mix(textureGrad(uGround, vec3(u1, l), g1x, g1y).rgb, textureGrad(uGround, vec3(u2, l), g2x, g2y).rgb, f);
  nrm += w * mix((textureGrad(uGroundN, vec3(u1, l), g1x, g1y).xy * 2.0 - 1.0) * R1, (textureGrad(uGroundN, vec3(u2, l), g2x, g2y).xy * 2.0 - 1.0) * R2, f) * (top ? 1.5 : 1.0);
  mean += w * uGroundMean[i];
}
`,TERRAIN_PHOTO=`
    float groundWet = 0.0, plantShade = 1.0;
    vec2 groundN = vec2(0.0);
    {
      vec3 base = diffuseColor.rgb;
      // The light version has no photographs, and its trees end after 2.2 km: there noise draws the crowns of a wood: tops in the light, dark gaps, each brighter on the side of the sun.
      if (uGroundOn < 0.5 && woodK > 0.01) {
        vec2 q = P / 10.5 + 3.0, sunP = normalize(vec2(uSunDir.x, -uSunDir.z) + 1e-4) * 0.32;
        float see = 1.0 - smoothstep(2.4, 6.5, max(px * 0.6, sqrt(px * pxA))), h = vnoise(q), lit = (h - vnoise(q + sunP)) * see, top = mix(0.5, smoothstep(0.28, 0.70, h), see);
        vec3 crown = mix(vec3(0.012, 0.028, 0.009), vec3(0.056, 0.102, 0.023), top * 0.66 + n21 * 0.20 + n62 * 0.14) * (1.0 + 1.5 * lit);
        base = mix(base, crown * clamp(dot(base, LUMA) / 0.065, 0.80, 1.25), woodK);
      }
      float closeK = uGroundOn * (1.0 - smoothstep(1.5, 4.0, px)) * (1.0 - waterF), aboveK = uGroundOn * (1.0 - smoothstep(12.0, 30.0, pxA));
      float field = riceCover * (1.0 - riceBund), edge = riceCover * riceBund, cut = step(0.92, riceStage), wet = step(riceStage, 0.18), drained = smoothstep(0.62, 0.84, riceStage);
      float coverK = uCoverK.x * (1.0 - smoothstep(uCoverK.y, uCoverK.z, camDist)) * closeK, soilK = 0.0, turf = 0.0, stand = 0.0;
      if (coverK > 0.01) {
        stand = field * smoothstep(0.10, 0.32, riceStage) * (1.0 - cut);
        float weeds = smoothstep(-0.004, 0.026, base.g - max(base.r, base.b) * 0.97) * (1.0 - field), n = n2 * 0.55 + n06 * 0.45;
        soilK = coverK * max(stand, max(weeds * 0.80 * (1.0 - 0.6 * floorK), field * cut * (1.0 - riceBurnt) * 0.45));
        turf = smoothstep(0.36, 0.64, n + (weeds * 0.62 * (1.0 - 0.8 * field) - 0.5) * 0.95);
        vec3 soil = mix(mix(vec3(0.150, 0.114, 0.074), vec3(0.245, 0.200, 0.138), 0.6 * n + 0.4 * n7), mix(vec3(0.075, 0.108, 0.030), vec3(0.120, 0.128, 0.048), n7), turf);
        base = mix(base, soil * mix(vec3(1.0), vec3(0.42, 0.44, 0.46), stand * (1.0 - drained)), soilK);         // wet mud until the field is drained
        plantShade = 1.0 - coverK * (0.50 * stand + 0.16 * weeds);
      }
      float veg = smoothstep(0.0, 0.035, base.g - max(base.r, base.b) * 0.95), mudBank = smoothstep(0.03, 0.2, msk.r) * (1.0 - riceCover), bareK = closeK * (1.0 - soilK);
      float yard = max(1.0 - riceCover - mudBank - floorK - stonyK - rockW - woodK - villK, 0.0) * bareK, dusty = yard * (1.0 - veg);
      vec3 g2 = vec3(0.0); int ga = 0, gb = 0;                               // the three largest shares, the pictures of the first two
      #define LAYER(i, v) { float q = v; if (q > g2.x) { g2 = vec3(q, g2.xy); gb = ga; ga = i; } else if (q > g2.y) { g2 = vec3(g2.x, q, g2.y); gb = i; } else g2.z = max(g2.z, q); }
      LAYER(0, (field * wet + mudBank) * bareK)                                                                    // wet mud
      LAYER(1, (edge * 0.6 + field * cut * 0.2 * (1.0 - smoothstep(0.10, 0.35, px))) * bareK + soilK * (1.0 - turf))   // dry bunds, a little soil under stubble, clay between the plants
      LAYER(2, yard * veg + (edge * 0.4 + floorK * 0.25 * veg) * bareK + soilK * turf)                             // grass
      float litter = max(hillF, smoothstep(0.44, 0.62, n7 * 0.55 + n2 * 0.45));                                    // (gardens of the plain: leaves lie in drifts, bare earth between them; hill woods: everywhere)
      LAYER(3, dusty * (1.0 - concK) + (field * cut * riceBurnt * 0.6 + floorK * (1.0 - litter)) * bareK)          // dirt yards, paths, burnt, garden earth
      LAYER(5, field * (1.0 - wet) * (1.0 - cut * (1.0 - 0.5 * (1.0 - riceBurnt) * (1.0 - 0.8 * smoothstep(0.2, 0.6, px)))) * bareK)      // growing rice; cut: its rows, tinted to straw, read as stubble
      LAYER(6, dusty * (concK - screedK))                                                                          // cast ground of the towns, dusty
      LAYER(7, dusty * screedK)                                                                                    // or smooth cement
      LAYER(8, floorK * litter * (1.0 - 0.45 * veg) * bareK)                                                       // fallen leaves
      LAYER(9, stonyK * bareK)
      LAYER(10, rockW * uGroundOn * (1.0 - smoothstep(6.0, 16.0, px)))
      LAYER(11, woodK * aboveK)
      LAYER(12, villK * aboveK)
      float wa = g2.x - g2.z, wb = g2.y - g2.z, W = wa + wb;                   // (less the third: no edge where the second and third change places)
      if (W > 0.02) {
        vec3 pc = vec3(0.0), pm = vec3(0.0);
        float patches = 2.0 * smoothstep(0.22, 0.78, n21 * 0.5 + n7 * 0.5);
        layerTap(ga, P, dPx, dPy, px, ga > 10 ? n62 * 2.0 : patches, wa, pc, pm, groundN);
        if (wb > 0.01) layerTap(gb, P, dPx, dPy, px, gb > 10 ? n62 * 2.0 : patches, wb, pc, pm, groundN);
        pc /= W; pm /= W; groundN /= W;
        // light and dark of the photo on the ground's colour (contrast softened), part of its own colour at the ground's brightness
        float top = ((ga > 10 ? wa : 0.0) + (gb > 10 ? wb : 0.0)) / W, rocky = ((ga == 10 ? wa : 0.0) + (gb == 10 ? wb : 0.0)) / W, k = min(g2.x + g2.y, 1.0);      // (granite keeps its own grey)
        float drift = (1.0 - hillF) * ((ga == 8 ? wa : 0.0) + (gb == 8 ? wb : 0.0)) / W;      // leaves in the gardens of the plain: trodden, damp, darker than in the hill woods
        vec3 detailed = base * mix(vec3(1.0), pc / max(pm, vec3(1e-3)), mix(0.75 - 0.25 * drift, 1.0, top)), own = pc * dot(base, LUMA) / max(dot(pm, LUMA), 1e-3);
        base = mix(base, mix(detailed, own, mix(0.35 * (1.0 - rocky) * (1.0 - 0.6 * drift), 0.70, top)) * (1.0 - 0.20 * drift), k);
        groundN *= k;
        groundWet = k * max(((ga == 0 ? wa : 0.0) + (gb == 0 ? wb : 0.0)) / W, 0.8 * (1.0 - drained) * stand * coverK);
      }
      diffuseColor.rgb = base * plantShade;
    }
`,TERRAIN_WATER=`
    // water: silty river, olive ponds, green hill lakes; what the current and the wind draw on it: render/current.js
    float lake = smoothstep(6.0, 9.0, vWPos.y / uExag);
    // mask blue: 0.2 still water (ponds, scripts/web_satellite.py), 0.4 an olive temple pond, 0.7 a clear blue-green natural lake (Búng Bình
    // Thiên), 1 a jade quarry lake (terrain.js setPatches). No current there, little room for waves: mostly glassy.
    float calmK = smoothstep(0.08, 0.18, msk.b), jadeK = msk.b * smoothstep(0.26, 0.36, msk.b), wFloat = 0.0;
    if (msk.b > 0.3) waterF *= lakeFlat(P, vWPos.y);
    Current cur = Current(0.0, 1.0, 0.0, 0.0, vec2(0.0));
    if (waterF + bank > 0.0) {
      float run = (1.0 - calmK) * (1.0 - lake);
      if (run > 0.01) cur = waterCurrent(P, binOf(msk.a), uTime, 0.85, 1.0 - msk.g, px, 1.0);
      // Mekong water is silt-laden: milky brown ("nước phù sa"); village ponds olive with algae; hill lakes stay clear green
      vec3 tone1 = mix(mix(vec3(0.222, 0.174, 0.108) * (1.0 + cur.tone * run * SILT), vec3(0.108, 0.112, 0.054), calmK * 0.8), vec3(0.025, 0.12, 0.105), lake);
      tone1 = mix(tone1, vec3(0.06, 0.2, 0.15), jadeK);
      tone1 = mix(tone1, vec3(0.04, 0.17, 0.16), smoothstep(0.5, 0.68, jadeK) * (1.0 - smoothstep(0.78, 0.92, jadeK)));
      if (all(lessThan(abs(P - vec2(-19490.,-7770.)), vec2(158.,90.)))) tone1 = vec3(.13,.102,.055);
      vec3 photo = diffuseColor.rgb, wcol = mix(photo, tone1, mix(0.82, 0.95, max(jadeK, calmK * 0.9)));
      wFloat = max(cur.foam, cur.leaf) * run * waterF;
      wcol = mix(wcol, mix(vec3(0.44, 0.385, 0.28), mix(vec3(0.075, 0.105, 0.025), vec3(0.17, 0.115, 0.045), step(0.5, dice(P * 1.61))), step(cur.foam, cur.leaf)), wFloat);
      diffuseColor.rgb = mix(photo, wcol, waterF);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.11, 0.085, 0.047), bank * (1.0 - smoothstep(4000.0, 20000.0, camDist)) * 0.45);      // clear river bank: the edge a little darker
    }

    // seen from high up, the land outside the province is the antique map the 3D map lies on (render/maptable.js): paper and ink, no
    // water sheen, no relief bumps; the province keeps its colour. Near the rim of the data the paper comes first, so no straight edge shows.
    float rim = 1.0 - smoothstep(1500.0, 11000.0, min(52050.0 - abs(P.x), 49815.0 - abs(P.y)) + 2600.0 * n62);
    float mapOut = uMapMode > 0.001 ? min(uMapMode * (1.0 + 5.0 * rim), 1.0) * out01 : 0.0;
    if (mapOut > 0.001) {
      diffuseColor.rgb = mix(diffuseColor.rgb, oldMap(P, px), mapOut);
      waterF *= 1.0 - mapOut; paddyWet *= 1.0 - mapOut; groundWet *= 1.0 - mapOut; groundN *= 1.0 - mapOut;
    }
`,SOIL_GLSL=`
uniform vec3 uCoverK;      // plants shown (0..1), distance over which they thin out (ground-cover.js)
vec3 coverSoil(vec2 p, vec2 gx, vec2 gy, float px, float grassy, inout vec2 nrm) {
  float gLod = log2(max(px / 0.02, 1.0)), gS = exp2(floor(gLod)), gF = fract(gLod);
  vec3 a = vec3(0.0), b = vec3(0.0);
  vec2 na = vec2(0.0), nb = vec2(0.0);
  groundTap(1, p, gx, gy, gS, gF, 1.0, a, na);
  groundTap(2, p, gx, gy, gS, gF, 1.0, b, nb);
  float n = vnoise(p / 1.7) * 0.55 + vnoise(p / 0.42) * 0.45, m = vnoise(p / 5.3 + 7.0);
  vec3 clay = mix(vec3(0.150, 0.114, 0.074), vec3(0.245, 0.200, 0.138), 0.6 * n + 0.4 * m) * mix(vec3(1.0), a / max(uGroundMean[1], vec3(1e-3)), 0.85);
  vec3 turf = mix(vec3(0.075, 0.108, 0.030), vec3(0.120, 0.128, 0.048), m) * mix(vec3(1.0), b / max(uGroundMean[2], vec3(1e-3)), 0.85);
  float g = smoothstep(0.36, 0.64, n + (grassy - 0.5) * 0.95);
  nrm = mix(na, nb, g);
  return mix(clay, turf, g);
}
`,SHORE_TAG=`float tagLen = dot(normal, normal);
  vCollar = step(2.0, tagLen) - step(tagLen, 0.8) - step(tagLen, 0.4);`,COLLAR_NORMAL=`#include <beginnormal_vertex>
  ${SHORE_TAG}
  objectNormal = normalize(objectNormal);`;function patchTerrainMaterial(material,maskTexture,shared,{maskXf=[1,1,0,0],texelM=20,crop=null}={}){let uniforms={uMask:{value:maskTexture},uCrop:{value:crop||NO_CROP},uRice:shared.uRice||{value:0},uField:{value:new THREE6.Vector4(FIELD.block[0],FIELD.block[1],FIELD.step,FIELD.bundHeight)},uMaskXf:{value:new THREE6.Vector4(...maskXf)},uTexelM:{value:texelM},uDetail:shared.uDetail};material.userData.terrainUniforms=uniforms,texelM<7&&(material.defines={...material.defines,LAND_PHOTO:""}),material.onBeforeCompile=shader=>{Object.assign(shader.uniforms,uniforms,GROUND,COVER_UNIFORMS,WAVES,FX,CANAL_UNIFORMS,{uTime:shared.uTime,uExag:shared.uExag},shared.mapTable||{},shared.terrainEdits||{}),shader.vertexShader=shader.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWPos;
varying vec2 vGroupUv;
varying vec3 vWNormal;
varying float vCollar;`).replace("#include <beginnormal_vertex>",`${COLLAR_NORMAL}
vWNormal = objectNormal;`).replace("#include <uv_vertex>",`#include <uv_vertex>
vGroupUv = uv;`).replace("#include <project_vertex>",`#include <project_vertex>
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
varying float vCollar;
`+GLSL_COMMON+LAYER_GLSL+GRANITE_GLSL+MAP_GLSL+EDITS_GLSL+PITS_GLSL+CANAL_GLSL+WAVE_GLSL+CURRENT_GLSL).replace("#include <map_fragment>",TERRAIN_LAND+TERRAIN_PHOTO+TERRAIN_WATER).replace("#include <lights_pars_begin>",`${SKY_GLSL}${SHINE_GLSL}${FX_GLSL}
#include <lights_pars_begin>`).replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        float mirrorK = max(waterF, paddyWet);                             // open water, and the water that stands on the fields
        roughnessFactor = mix(roughnessFactor, 0.62, groundWet * 0.7);
        roughnessFactor = mix(roughnessFactor, 0.33, mirrorK);
      `).replace("#include <normal_fragment_maps>",`
        #include <normal_fragment_maps>
        normal = normalize(normal + (viewMatrix * vec4(groundN.x, 0.0, -groundN.y, 0.0)).xyz * 0.7);
        // water: its normal in the world, and the slopes below the size of a pixel (render/waves.js): ripples as strong as the wind is here,
        // weaker in the lee of the banks and where the current wells up. Ponds and flooded fields: a few small ones.
        vec3 wN = vec3(0.0, 1.0, 0.0); float wRest = 0.0, wGleam = 0.0, wEdge = 0.0, wFar = 5.0 + 0.33 * camDist, still = max(calmK, 1.0 - waterF);
        if (mirrorK > 0.01) {
          vec2 mu0 = vGroupUv * uMaskXf.xy + uMaskXf.zw, up = -uWaveK.zw / 26880.0 * uMaskXf.xy, windK = windOnWater(P, uWaveK.zw, uTime, px);
          float lee = 1.0 - (0.42 * (1.0 - textureLod(uMask, mu0 + up * 32.0, 0.0).r) + 0.22 * (1.0 - textureLod(uMask, mu0 + up * 110.0, 1.0).r)) * waterF;
          // Across the river the crests bend between eddies. Keep still water on its own waves.
          vec2 crest = P + (vec2(n21, n62) - 0.5) * vec2(6.5, 13.0) * ((1.0 - still) * (1.0 - lake));
          vec2 slope = waveSlope(crest, dPx, dPy, windK.x * cur.ripples * lee * (1.0 - 0.72 * still), windK.y * lee * lee * (1.0 - 0.96 * still) * (1.0 - 0.6 * lake), wRest, wGleam);
          slope += cur.slope * (1.0 - still); wRest += 0.02 * wFloat;
          slope += rainSlope(vWPos, camDist, uTime, wRest);
          vec3 fx = waterFx(vWPos, camDist, wFar, wEdge) * waterF; wEdge *= waterF; slope += fx.xy; wFloat = max(wFloat, fx.z); wRest += 0.03 * fx.z;                 // wakes, rings, the line at what stands in the water
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.385, 0.28), fx.z) * (1.0 - 0.6 * wEdge);
          wN = normalize(vec3(-slope.x, 1.0, slope.y));               // world z = -north
          normal = normalize(mix(normal, normalize((viewMatrix * vec4(normalize(wN + vec3(0.0, 1.0, 0.0)), 0.0)).xyz), mirrorK));
        }
      `).replace("#include <aomap_fragment>","reflectedLight.indirectDiffuse *= mix("+SHADE_LIGHT+`, vec3(1.0), waterF);
#include <aomap_fragment>`).replace("#include <opaque_fragment>",`
        // water: the light out of its depth, and what its surface mirrors (render/waves.js); the shadow-mapped, cloud-dimmed sun from the
        // light loop glitters, so the shade under trees and clouds has none
        if (mirrorK > 0.01) {
          vec3 wV = normalize(cameraPosition - vWPos), sunL = vec3(0.0); float Fr, mk = mirrorShare(vWPos, camDist, 1.5, 6.0);
          #if NUM_DIR_LIGHTS > 0
            sunL = directLight.color;
          #endif
          // trees and houses too far away for the mirrored scene (about 14 m high): they hide the sky where the ray thrown back passes low over
          // land. Three places along it on the water mask; group UV runs 0..1 east / north over 26.88 km.
          float flatV = max(length(wV.xz), 1e-3), rise = wV.y / flatV, sp = 0.04 + 1.8 * sqrt(wRest);
          vec2 mu = vGroupUv * uMaskXf.xy + uMaskXf.zw, st = vec2(-wV.x, wV.z) / flatV / 26880.0 * uMaskXf.xy;
          vec3 ld = vec3(textureLod(uMask, mu + st * 34.0, 0.0).r, textureLod(uMask, mu + st * 130.0, 1.0).r, textureLod(uMask, mu + st * 520.0, 3.0).r);
          vec3 oc = (1.0 - smoothstep(vec3(0.3), vec3(0.6), ld)) * smoothstep(vec3(rise - sp), vec3(rise + sp), vec3(0.41, 0.108, 0.027));
          vec3 shine = waterShine(vWPos, wV, wN, wRest, mk, wFar, vec4(vec3(0.07, 0.085, 0.05) * dayK() * (0.75 + 0.5 * n62), max(oc.x, max(oc.y, oc.z)) * mix(0.5, 0.9, uRefl.x) * waterF * (1.0 - 0.85 * mk)), sunL, Fr);
          shine *= mix(vec3(1.0), vec3(1.0, 0.95, 0.82), max(waterF * (1.0 - lake) * (1.0 - jadeK), paddyWet)) * (1.0 - 0.9 * wFloat) * (1.0 - 0.7 * wEdge);          // (a film of silt; foam and leaves mirror nothing)
          Fr *= 1.0 - 0.9 * wFloat;
          outgoingLight = mix(outgoingLight, totalDiffuse * (1.0 - Fr) * (1.0 + 2.2 * wGleam) + shine + totalEmissiveRadiance, mirrorK);
        }
        #include <opaque_fragment>
        gl_FragColor.a = 1.0 + mirrorK;      // (no screen-space shade on water: render/pipeline.js)
      `),patchCloudShadow(shader,skyUniforms()),shader.fragmentShader=shader.fragmentShader.replace("float cloudShade = cloudShadow(cloudWP);","float cloudShade = mix(cloudShadow(cloudWP), 1.0, max(mapOut * 0.85, smoothstep(5000.0, 11000.0, cameraPosition.y)));")},material.customProgramCacheKey=()=>"cuulong-terrain-land-10-plots"+(texelM<7?"-photo":"")}function patchPathMaterial(material){material.onBeforeCompile=sh=>{Object.assign(sh.uniforms,GROUND,COVER_UNIFORMS),sh.vertexShader=sh.vertexShader.replace("#include <common>",`#include <common>
attribute float aEdge; varying vec3 vPathW; varying float vEdge;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        transformed.y += 0.0012 * distance(cameraPosition, transformed) * step(aEdge, 0.95);      // stays above the ground drawn coarser further out`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vPathW = (modelMatrix * vec4(transformed, 1.0)).xyz; vEdge = aEdge;`),sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
precision mediump sampler2DArray;
varying vec3 vPathW; varying float vEdge;
${GROUND_GLSL}${SOIL_GLSL}`).replace("#include <map_fragment>",`
          vec2 P = vec2(vPathW.x, -vPathW.z), gx = dFdx(P), gy = dFdy(P), pathN = vec2(0.0), n2 = vec2(0.0);
          float px = max(length(fwidth(P)), 1e-3), gLod = log2(max(px / 0.02, 1.0)), gS = exp2(floor(gLod)), gF = fract(gLod);
          vec3 grit = vec3(0.0);
          if (uGroundOn > 0.5) groundTap(3, P, gx, gy, gS, gF, 1.0, grit, pathN); else grit = uGroundMean[3];
          float n = vnoise(P / 1.3) * 0.6 + vnoise(P / 0.35) * 0.4, wide = vnoise(P / 4.1 + 3.0);
          vec3 clay = mix(vec3(0.205, 0.148, 0.098), vec3(0.330, 0.255, 0.178), 0.55 * n + 0.45 * wide) * mix(vec3(1.0), grit / max(uGroundMean[3], vec3(1e-3)), 0.9);
          float green = smoothstep(0.50, 0.95, vEdge + (n - 0.5) * 0.55);
          vec3 side = uGroundOn > 0.5 ? coverSoil(P, gx, gy, px, 0.75, n2) : vec3(0.11, 0.13, 0.05);
          diffuseColor.rgb = mix(clay * (1.0 - 0.22 * exp(-pow(abs((vEdge - 0.36)) / 0.15, 2.0))), side, green);      // two darker wheel or foot tracks
          pathN = mix(pathN, n2, green);`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
  normal = normalize(normal + (viewMatrix * vec4(pathN.x, 0.0, -pathN.y, 0.0)).xyz * 0.8);`),patchCloudShadow(sh,skyUniforms())},material.customProgramCacheKey=()=>"cuulong-path-1"}function patchBundMaterial(material){material.onBeforeCompile=sh=>{Object.assign(sh.uniforms,GROUND,COVER_UNIFORMS,CANAL_UNIFORMS),sh.vertexShader=sh.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vBundW;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vBundW = (modelMatrix * vec4(transformed, 1.0)).xyz;`),sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
precision mediump sampler2DArray;
varying vec3 vBundW;
${GROUND_GLSL}${SOIL_GLSL}${BUND_GLSL}${CANAL_GLSL}`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
          float bundD = distance(vBundW, cameraPosition);
          if (smoothstep(300.0, 450.0, bundD) > fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) || inCanal(vec2(vBundW.x, -vBundW.z), vBundW.y)) discard;`).replace("#include <map_fragment>",`
          vec2 P = vec2(vBundW.x, -vBundW.z), gx = dFdx(P), gy = dFdy(P), bundN = vec2(0.0);
          float px = max(length(fwidth(P)), 1e-3), k = uCoverK.x * (1.0 - smoothstep(uCoverK.y, uCoverK.z, bundD)) * step(0.5, uGroundOn);
          diffuseColor.rgb = BUND_COLOUR(vnoise(P / 6.7 + 5.0), vnoise(P / 21.0), vnoise(P / 1.9 + 11.0));
          if (k > 0.01) diffuseColor.rgb = mix(diffuseColor.rgb, coverSoil(P, gx, gy, px, 0.80, bundN) * 0.86, k * 0.92);`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
  normal = normalize(normal + (viewMatrix * vec4(bundN.x, 0.0, -bundN.y, 0.0)).xyz * 0.8 * k);`),patchCloudShadow(sh,skyUniforms())},material.customProgramCacheKey=()=>"cuulong-bunds-near-4-canals"}var COVER={none:0,grass:1,lawn:2,rice:3,under:4,stubble:5,bank:6},COVER_UNIFORMS={uCoverK:{value:new THREE6.Vector3(0,60,180)}},COVER_KIND=`
    // green enough for plants? (the painted colour decides, so bare earth, paths and courts stay bare)
    vec3 gc = diffuseColor.rgb;
    float grn = smoothstep(-0.004, 0.026, gc.g - max(gc.r, gc.b) * 0.97);
    float kind = 0.0, dens = 0.0, par = 0.0, tall = 1.0;
    float patchy = n7 * 0.6 + n2 * 0.4;
    float dryG = smoothstep(0.86, 1.12, gc.r / max(gc.g, 1e-3));
    if (waterF < 0.4) {
      float shoreK = smoothstep(0.03, 0.12, msk.r);                       // within some 8 m of the water
      if (riceCover > 0.5 && riceBund < 0.45) {
        if (riceStage >= 0.92) { kind = 5.0; par = riceBurnt; dens = mix(0.85, 0.10, riceBurnt); tall = 0.8 + 0.4 * patchy; }
        else if (riceStage >= 0.08) {
          kind = 3.0; par = (riceStage - 0.08) / 0.84;
          dens = smoothstep(0.0, 0.10, par) * 0.85 + 0.15;
          tall = 0.88 + 0.24 * n21;
        }
      } else if (riceCover > 0.5) {                                        // bunds and dykes: weeds, bare where they are walked on
        kind = 1.0; dens = 0.9 * grn; par = 0.25 * patchy; tall = 0.45 + 0.75 * patchy;
      } else if (shoreK > 0.4 && builtK < 0.5) {                           // reeds and para grass along the water
        kind = 6.0; dens = smoothstep(0.30, 0.55, patchy) * (1.0 - 0.7 * townK) * (1.0 - smoothstep(0.1, 0.5, paved)); par = dryG;
        tall = 0.55 + 0.6 * n21;
      } else {
        float open = max(1.0 - smoothstep(0.08, 0.45, paved), weedK) * (1.0 - smoothstep(0.1, 0.5, rockW));
        if (lawnK > 0.5) { kind = 2.0; dens = open; }
        else if (hillF > 0.5) {                                            // undergrowth of the hills; where none grows under the trees their fallen leaves
          kind = 4.0; dens = open * grn * mix(0.45, 1.0, smoothstep(0.25, 0.6, patchy)); par = dryG; tall = 0.6 + 0.8 * n21;
          if (grn < 0.35 && floorK > 0.4) { dens = open * 0.7; par = 1.0; }
        } else {
          float thin = weedK * smoothstep(0.08, 0.45, paved);                // (grass that thins out stands lower too)
          kind = 1.0; dens = max(open * grn * mix(0.25, 1.0, smoothstep(0.30, 0.62, patchy)), thin * thin * 0.9) * (1.0 - 0.25 * townK); par = dryG;
          tall = (0.55 + 0.9 * patchy * (1.0 - 0.5 * townK)) * mix(1.0, 0.45 + 0.55 * thin, smoothstep(0.08, 0.45, paved));
          if (bedK > 0.2) { kind = ${COVER.under}.0; dens = bedK; par = 0.0; tall = 0.42; }              // (vegetables)
        }
      }
    }`,COVER_OUT=`
      layout(location = 0) out highp uvec4 oAB;
      void coverOut(vec4 a, vec4 b) { uvec4 k = uvec4(clamp(b, 0.0, 1.0) * 255.0 + 0.5); oAB = uvec4(packHalf2x16(a.xy), packHalf2x16(a.zw), k.x | (k.y << 8) | (k.z << 16) | (k.w << 24), 1u); }`,COVER_IN=`
  uniform highp usampler2D tAB;
  vec4 coverA(ivec2 q) { uvec2 v = texelFetch(tAB, q, 0).xy; return vec4(unpackHalf2x16(v.x), unpackHalf2x16(v.y)); }
  vec4 coverB(ivec2 q) { uint v = texelFetch(tAB, q, 0).z; return vec4(uvec4(v, v >> 8, v >> 16, v >> 24) & 255u) / 255.0; }`;function terrainCoverMaterial(material,shared,own){let map=material.map,second=map?.channel===1;return new THREE6.ShaderMaterial({glslVersion:THREE6.GLSL3,side:THREE6.DoubleSide,defines:{...map?{USE_MAP:""}:{},..."LAND_PHOTO"in(material.defines||{})?{LAND_PHOTO:""}:{}},uniforms:Object.assign({},material.userData.terrainUniforms,GROUND,CANAL_UNIFORMS,{uGroundOn:{value:0},uTime:shared.uTime,uExag:shared.uExag,uNoise4:GLOBALS.uNoise4},shared.mapTable||{},shared.terrainEdits||{},{map:{value:map},uMapT:{value:map?map.matrix:new THREE6.Matrix3}},own),vertexShader:`
      ${second?"attribute vec2 uv1;":""}
      uniform mat3 uMapT;
      varying vec3 vWPos, vWNormal; varying vec2 vGroupUv, vMapUv; varying float vCollar;
      void main() {
        ${SHORE_TAG}
        vWNormal = normalize(normal);
        vGroupUv = uv;
        vMapUv = (uMapT * vec3(${second?"uv1":"uv"}, 1.0)).xy;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWPos = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,fragmentShader:`
      precision highp sampler2DArray;
      ${COVER_OUT}
      #include <common>
      #ifdef USE_MAP
        uniform sampler2D map; varying vec2 vMapUv;
      #endif
      varying float vCollar; uniform vec3 uEye; uniform float uBase;
      ${GLSL_COMMON}${GRANITE_GLSL}${MAP_GLSL}${EDITS_GLSL}${PITS_GLSL}${CANAL_GLSL}
      void main() {
        vec4 diffuseColor = vec4(1.0);
        ${TERRAIN_LAND.replaceAll("cameraPosition","uEye")}
        ${COVER_KIND}
        coverOut(vec4(gc, vWPos.y - uBase), vec4(kind / 8.0, dens, par, tall * 0.5));
      }`})}export{GROUND,loadGround,MAP_GLSL,MAP_UNIFORMS,shrinkSheet,MapTable,HERO_GLSL,CUTS,CUT_GLSL,editUniforms,applyEdits,CANAL_UNIFORMS,CANAL_GLSL,addCut,removeCut,CUT_REACH,updateCanalCut,CURRENT_GLSL,FX,FX_GLSL,WaterFx,SHADE_LIGHT,GRANITE_GLSL,COLLAR_NORMAL,patchTerrainMaterial,patchPathMaterial,patchBundMaterial,COVER,COVER_UNIFORMS,COVER_OUT,COVER_IN,terrainCoverMaterial};
