import"./quick.js";
import{squeeze}from"./chunk-64CBDHGD.js";import{fetchBuffer,mapBitmap}from"./chunk-S7NQCGDA.js";import{whole}from"./chunk-TZ6EWNKH.js";import{bird_motion_exports,soon,staticAnimal,work}from"./chunk-4GIFP4C7.js";import{beast_motion_exports}from"./chunk-EFJKZ7QF.js";import{forget}from"./chunk-GLAOQACP.js";import*as THREE from"three";var BONE_TEXELS=93,ACROSS=4,PLAIN={"rong-roc-vang":[.34,.235,.12,.35],"rong-roc":[.36,.25,.13,.35],vac:[.21,.15,.1,.5],"ga-mai":[.74,.53,.28,.38],"ga-trong":[.5,.4,.26,.15],"ga-noi":[.2,.19,.18,.25],"ga-con":[.1,.075,.05,.4]},COATS={bo:[.42,.21,.095,.3],de:[.27,.135,.07,.13],trau:[.36,.27,.23,.35],cho:[.03,.027,.025,.3],meo:[.62,.27,.085,.35],"vooc-bac":[.62,.35,.115,.35],cuu:[.165,.082,.043,-.16],"cuu-con":[.155,.076,.04,-1.2],raica:[.1,.065,.04,.3],"ech-dong":[.085,.085,.03,.3],ngoe:[.19,.11,.05,.3],"ech-cay":[.33,.17,.07,.3],"chang-xanh":[.13,.12,.045,.3],"doi-bay":[.055,.035,.024,.3],"doi-treo":[.055,.035,.024,.3]},SETS={birds:{motion:bird_motion_exports,plain:PLAIN},beasts:{motion:beast_motion_exports,plain:COATS},dogs:{plain:{}}},room=(w,h,n,srgb,small)=>Object.assign(new THREE.DataArrayTexture(null,w,h,n),{format:THREE.RGBAFormat,type:THREE.UnsignedByteType,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:!0,anisotropy:small?2:4,colorSpace:srgb?THREE.SRGBColorSpace:THREE.NoColorSpace,needsUpdate:!0});function filler(renderer){let gl=renderer.getContext(),bitmap=async(file,width)=>mapBitmap(await fetchBuffer(file,1,"blob"),{premultiplyAlpha:"none",colorSpaceConversion:"none",...width?{resizeWidth:width,resizeHeight:width/2}:{}}),open=(tex,kind)=>{renderer.state.activeTexture(gl.TEXTURE0),renderer.state.bindTexture(kind,renderer.properties.get(tex).__webglTexture),gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!1),gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE),gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)};return{gl,bitmap,open,put:(tex,b,i)=>{open(tex,gl.TEXTURE_2D_ARRAY),gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,b.width,b.height,1,gl.RGBA,gl.UNSIGNED_BYTE,b),renderer.state.unbindTexture(),b.close()}}}var VERT=ROWS=>`
attribute vec2 aT; attribute vec4 aU, aB; attribute vec4 iP, iR, iA;${whole(["aB"])}uniform highp sampler2D tPose;
flat varying vec4 vB; varying vec2 vT; varying vec3 vBU;
#ifdef BEAST
varying float vSide; varying vec2 vRest;
#endif
mat3x4 birdBone(ivec2 at, float b) { int c = at.x + int(b + 0.5) * 3; return mat3x4(texelFetch(tPose, ivec2(c, at.y), 0), texelFetch(tPose, ivec2(c + 1, at.y), 0), texelFetch(tPose, ivec2(c + 2, at.y), 0)); }
mat3x4 birdRow(ivec2 at, vec4 k) { mat3x4 m = birdBone(at, k.y) * (k.w / 255.0); if (k.w < 254.5) m += birdBone(at, k.z) * (1.0 - k.w / 255.0); return m; }
mat3x4 birdPose(int sp, float row, vec4 k) {
  float f = floor(row), u = row - f;
  ivec2 at = ivec2((sp % ${ACROSS}) * ${BONE_TEXELS}, (sp / ${ACROSS}) * ${ROWS} + int(f));
  #ifdef FAR
    if (u > 0.5) at.y += 1;
    return birdRow(at, k);
  #else
    mat3x4 m = birdRow(at, k);
    if (u > 0.002) m = m * (1.0 - u) + birdRow(at + ivec2(0, 1), k) * u;
    return m;
  #endif
}
mat3 birdTurn(vec3 a) {                                       // heading, pitch, roll
  vec3 c = cos(a), s = sin(a);
  return mat3(c.x, 0.0, -s.x, 0.0, 1.0, 0.0, s.x, 0.0, c.x) * mat3(1.0, 0.0, 0.0, 0.0, c.y, -s.y, 0.0, s.y, c.y) * mat3(c.z, s.z, 0.0, -s.z, c.z, 0.0, 0.0, 0.0, 1.0);
}`,PLACE=`
int birdSp = int(iA.w);
mat3x4 bM = birdPose(birdSp, iA.x, aB);
if (iA.z > 0.001) bM = bM * (1.0 - iA.z) + birdPose(birdSp, iA.y, aB) * iA.z;
mat3 bT = birdTurn(iR.xyz);
vec3 objectNormal = bT * (vec4(normal, 0.0) * bM);
vec3 birdAt = iP.xyz + bT * ((vec4(position, 1.0) * bM) * iP.w);
vB = vec4(aB.x, float(birdSp), abs(iR.w), fract(iA.w) / 0.9);
vT = aT;
#ifdef BEAST
vSide = position.x; vRest = position.zy;
#endif`,SKIN={VERT,PLACE},LIGHT=`
float birdThin = 0.0, birdAo = 1.0, birdSoft = 0.0; vec3 birdN = vec3(0.0, 1.0, 0.0);
void RE_Direct_Bird(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir,
                    const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
  RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
  float nl = dot(birdN, directLight.direction), fwd = clamp(-dot(geometryViewDir, directLight.direction), 0.0, 1.0);
  vec3 lam = BRDF_Lambert(material.diffuseColor);
  reflectedLight.directDiffuse += directLight.color * clamp(0.06 - 0.94 * nl, 0.0, 1.0) * birdThin * (0.70 + 0.55 * fwd * fwd) * lam * vec3(1.0, 0.965, 0.90);   // sunlight through a feather
  reflectedLight.directDiffuse += directLight.color * birdSoft * max((nl + 0.45) / 1.45 - max(nl, 0.0), 0.0) * lam;                                              // soft plumage: light creeps round the edge
}
#undef RE_Direct
#define RE_Direct RE_Direct_Bird`,BirdKit=class{constructor(names,{base=new URL("../",import.meta.url).href,phone=!1,small=!1,skipNear=!1,shade=null,set="birds"}={}){Object.assign(this,{names,base,phone,small,skipNear,shade,set,...SETS[set]}),this.index=new Map(names.map((n,i)=>[n,i])),this.geo=new Map}async load(renderer,job=soon,keep=[],skip=null){let j=await(await fetch(`${this.base}models/animals/${this.set}.json`)).json();this.species=j.species,this.clips=new Map;let w=this.phone?256:this.small?512:1024,h=w/2,n=this.names.length,dir=`${this.base}textures/animals/${this.set}/${this.small?"s/":""}`,{ROWS}=this.motion,{gl,bitmap,open,put}=filler(renderer);this.tC=room(w,h,n,!0,this.small),this.tN=room(w/2,h/2,n,!1,this.small),this.tPose=Object.assign(new THREE.DataTexture(null,BONE_TEXELS*ACROSS,Math.ceil(n/ACROSS)*ROWS,THREE.RGBAFormat,THREE.HalfFloatType),{needsUpdate:!0});for(let t of[this.tC,this.tN,this.tPose])t.source.dataReady=!1,await job(()=>renderer.initTexture(t));await Promise.all(this.names.map(async(s,i)=>{if(s===skip||Array.isArray(skip)&&skip.includes(s))return;let d=this.species[s],omit=this.skipNear&&!keep.includes(s),[c2,m,r]=await Promise.all([bitmap(`${dir}${s}-c.webp`,this.phone&&w),bitmap(`${dir}${s}-n.webp`,this.phone&&w/2),fetchBuffer(`${this.base}models/animals/${this.set}/${s}.bin.gz`,1,"gzip").then(buf=>work({set:this.set,name:s,d:omit?{...d,lods:d.lods.slice(1)}:d,buf,full:keep.includes(s)},job))]);r.full&&this.clips.set(s,r.full),await job(()=>put(this.tC,c2,i)),await job(()=>put(this.tN,m,i)),await job(()=>{if(this.unpack(s,r.lods),omit){let levels=this.geo.get(s);levels.unshift(levels[0])}open(this.tPose,gl.TEXTURE_2D),gl.texSubImage2D(gl.TEXTURE_2D,0,i%ACROSS*BONE_TEXELS,Math.floor(i/ACROSS)*ROWS,BONE_TEXELS,ROWS,gl.RGBA,gl.HALF_FLOAT,r.half),renderer.state.unbindTexture(),forget(r.half)})}));for(let t of[this.tC,this.tN])await job(()=>{open(t,gl.TEXTURE_2D_ARRAY),gl.generateMipmap(gl.TEXTURE_2D_ARRAY),renderer.state.unbindTexture()});squeeze(this.tC,this.set+"C","color",.45),squeeze(this.tN,this.set+"N","normal",0,this.tC);let look=new Float32Array(n*5*4),c=new THREE.Color;return this.names.forEach((s,i)=>{let d=this.species[s],set=(r,hex,w2)=>{c.set("#"+hex),look.set([c.r,c.g,c.b,w2],(r*n+i)*4)};set(0,d.iris[0],d.pupil),set(1,d.iris[1],d.slit||0),set(2,d.gloss,Math.round((d.lid||0)*10)+(d.thin||0)*.99),set(3,...d.under),look.set(this.plain[s]||[.8,.8,.79,.65],(4*n+i)*4)}),this.tLook=Object.assign(new THREE.DataTexture(look,n,5,THREE.RGBAFormat,THREE.FloatType),{needsUpdate:!0}),this.uniforms={tPose:{value:this.tPose},tBirdC:{value:this.tC},tBirdN:{value:this.tN},tBirdLook:{value:this.tLook}},this.near=this.material(!1),this.far=this.material(!0),this}unpack(name,lods){this.geo.set(name,lods.map(l=>{let g=new THREE.InstancedBufferGeometry;return g.setAttribute("position",new THREE.BufferAttribute(l.p,3)),g.setAttribute("aT",new THREE.BufferAttribute(l.uv,2,!0)),g.setAttribute("normal",new THREE.BufferAttribute(l.nn,4,!0)),g.setAttribute("aU",new THREE.BufferAttribute(l.uu,4,!0)),g.setAttribute("aB",new THREE.BufferAttribute(l.k,4,!0)),g.setIndex(new THREE.BufferAttribute(l.idx,1)),this.set!=="dogs"&&staticAnimal(g),g}))}mesh(name,lod,cap){let s=this.geo.get(name)[lod],g=new THREE.InstancedBufferGeometry,data=new Float32Array(cap*12);for(let k in s.attributes)g.setAttribute(k,s.attributes[k]);g.setIndex(s.index),g.boundingSphere=s.boundingSphere;let b=new THREE.InstancedInterleavedBuffer(data,12,1).setUsage(THREE.DynamicDrawUsage);["iP","iR","iA"].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4))),g.instanceCount=0;let m=new THREE.Mesh(g,lod===2?this.far:this.near);return m.name=`${this.set==="birds"?"bird":"beast"}-${name}-${lod}`,m.frustumCulled=!1,m.visible=!1,m.raycast=()=>{},Object.assign(m.userData,{data,buffer:b,cap}),m}material(far){let m=new THREE.MeshStandardMaterial({roughness:.8,metalness:0,side:THREE.DoubleSide,...far?{}:{alphaTest:.45,alphaToCoverage:!0}}),beast=this.set!=="birds",own=this.glsl,kind={...beast?{BEAST:""}:{},...own?{[own.define]:""}:{},...far?{FAR:""}:{}},vert=own?own.vert:VERT(this.motion.ROWS),PLACE2=own?own.place:SKIN.PLACE,key=`cuulong-${own?own.key:beast?"beast":"bird"}`;m.defines={STANDARD:"",...kind},m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,this.uniforms),sh.vertexShader=sh.vertexShader.replace("#include <common>",`#include <common>
${vert}`).replace("#include <beginnormal_vertex>",`${PLACE2}
vBU = ${far?"aU.xyz * 0.5 + 0.5":"mat3(viewMatrix) * (bT * (vec4(aU.xyz, 0.0) * bM))"};`).replace("#include <begin_vertex>","vec3 transformed = birdAt;");let F=sh.fragmentShader.replace("#include <common>",`#include <common>
          precision highp sampler2DArray;
          flat varying vec4 vB; varying vec2 vT; varying vec3 vBU;
          #ifdef BEAST
          varying float vSide;
          #endif
          #ifdef DOG
          varying vec2 vD;
          #endif
          uniform sampler2DArray tBirdC, tBirdN; uniform highp sampler2D tBirdLook;
          vec4 birdLook(int row) { return texelFetch(tBirdLook, ivec2(int(vB.y + 0.5), row), 0); }
          #if defined(BEAST) && !defined(DOG)
          varying vec2 vRest;                                       // the place on the standing body: ahead, up (m)
          float birdPatch(vec2 p, float s) {                        // which places turn brown first as s falls: neck and head, then patches, other ones on either side; shanks and blaze last
            float k = fract(s * 37.0) * 6.28 + (vSide < 0.0 ? 2.2 : 0.0), a = smoothstep(0.10, 0.27, p.x + 0.35 * (p.y - 0.5) + 0.04 * sin(p.y * 19.0 + k));
            float f = mix(0.38 + 0.33 * sin(p.x * 10.5 + k + 1.7 * sin(p.y * 11.0 + 1.7 * k)) + 0.07 * sin(p.x * 31.0 - p.y * 23.0 + k), 0.72 + 0.14 * sin(p.y * 13.0 + k), a);
            return clamp(f * (0.35 + 0.65 * smoothstep(0.10, 0.36, p.y)) - 0.30 * smoothstep(0.022, 0.012, abs(vSide)) * smoothstep(0.38, 0.42, p.x), 0.06, 0.94);
          }
          #endif
          vec3 birdDress(vec3 c, float s) { vec4 q = birdLook(4);
            #if defined(BEAST) && !defined(DOG)
            if (q.w < 0.0) { float lamb = step(q.w, -1.0); q.w = -q.w - lamb; c *= mix(vec3(0.84, 0.75, 0.62), vec3(1.0), smoothstep(0.74, 1.0, s)); s = smoothstep(-0.05, 0.05, s - birdPatch(vRest * (1.0 + 0.52 * lamb), s) + (s < 0.74 ? 0.35 * (dot(c, vec3(0.3, 0.55, 0.15)) - 0.40) : 0.0)); }
            #endif
            return mix(q.rgb * (q.w + (1.0 - q.w) * 1.6 * dot(c, vec3(0.3, 0.55, 0.15))), c, s); }`).replace("#include <lights_physical_pars_fragment>",`#include <lights_physical_pars_fragment>
${LIGHT}`).replace("#include <opaque_fragment>",`#include <opaque_fragment>
 gl_FragColor.a = diffuseColor.a < 0.99 ? diffuseColor.a : 1.35;`).replace("#include <aomap_fragment>",`reflectedLight.indirectDiffuse *= birdAo; reflectedLight.indirectSpecular *= birdAo * birdAo;
#include <aomap_fragment>`);sh.fragmentShader=far?F.replace("#include <map_fragment>","diffuseColor.rgb = birdDress(pow(max(vBU, vec3(0.002)), vec3(2.2)), vB.w) * vB.z; float birdGl = 0.0;").replace("#include <roughnessmap_fragment>","float roughnessFactor = 0.8;").replace("#include <normal_fragment_begin>",`vec3 normal = normalize(vNormal);
          bool thin = vB.x > 0.5 && vB.x < 1.5; if (thin && !gl_FrontFacing) normal = -normal;
          vec3 nonPerturbedNormal = normal;
          birdThin = thin ? 0.55 : 0.0; birdSoft = 0.35; birdN = normal;`):F.replace("#include <map_fragment>",`
          int part = int(vB.x + 0.5);
          bool eye = part == 4, thin = part == 1;
          vec4 tc = texture(tBirdC, vec3(vT, vB.y));
          #ifdef DOG
          vec4 tn = textureGrad(tBirdN, vec3(vT.x, fract(vT.y * 2.0), 0.0), dFdx(vT) * vec2(1.0, 2.0), dFdy(vT) * vec2(1.0, 2.0));          // one relief for all coats and for both sides
          #else
          vec4 tn = texture(tBirdN, vec3(vT, vB.y));
          #endif
          float birdGl = tn.z, birdRough = part == 5 ? 0.38 : part == 6 ? 0.55 : mix(0.82, 0.48, birdGl);
          #ifdef BEAST
          if (part != 5) birdRough = mix(0.92, 0.24, birdGl);
          #endif
          if (eye) {
            vec4 ia = birdLook(0); vec2 e = vT * 2.0 - 1.0; float r = length(e), w = max(fwidth(r), 0.01), pu = ia.w, black = r;
            #ifdef BEAST
            e *= 1.5; r = length(e); w = max(fwidth(r), 0.01);
            float sl = birdLook(1).w; black = length(sl > 0.0 ? vec2(e.x * (1.0 - sl), e.y * (1.0 + 0.5 * sl)) : vec2(e.x * (1.0 - 3.2 * sl), e.y * (1.0 + 0.25 * sl)));      // lying (cattle, frogs) or standing (cats, geckos) pupils
            #endif
            vec3 iris = mix(ia.rgb, birdLook(1).rgb, smoothstep(pu + 0.12, 0.96, r)) * mix(1.0, 0.45, smoothstep(-0.2, 0.9, e.y));
            tc = vec4(mix(vec3(0.004), iris, smoothstep(pu - w, pu + w, black)) * (1.0 - 0.8 * smoothstep(0.88, 1.0, r)), 1.0);
            birdGl = 0.0; birdRough = 0.07; tn = vec4(0.5, 0.5, 0.0, 1.0);
            #ifdef BEAST
            #ifdef DOG
            float lh = vD.y;
            #else
            float lh = floor(birdLook(2).w) * 0.1;
            #endif
            float edge = 1.0 - 2.0 * lh - 0.32 * e.x * e.x, lid = lh > 0.0 ? max(smoothstep(edge - w, edge + w, e.y), smoothstep(0.88, 0.97, r)) : 0.0;      // the upper lid (share of the eye it covers), skin round the rim
            tc.rgb = tc.rgb * (1.0 - 0.6 * smoothstep(edge - 0.45, edge, e.y)) + 0.50 * smoothstep(0.20, 0.06, length(e - vec2(0.22, min(edge, 0.7) - 0.42)));      // its shade, and one soft point of light
            tc.rgb = mix(tc.rgb, birdLook(2).rgb * (0.75 + 0.35 * e.y), lid); birdRough = mix(0.12, 0.8, lid);
            #endif
          }
          vec2 ax = dFdx(vT) * 1024.0, ay = dFdy(vT) * 1024.0;
          float mip = max(0.0, 0.5 * log2(max(dot(ax, ax), dot(ay, ay)) + 1e-6));
          tc.a = part > 0 && part < 4 ? min(1.0, tc.a * (1.0 + 0.14 * mip)) : 1.0;
          if (thin && !gl_FrontFacing) { vec4 un = birdLook(3); tc.rgb = mix(tc.rgb, un.rgb, un.a); birdGl *= 0.35;
          #ifdef BEAST
          tc.rgb *= mix(0.16, 1.0, tn.w * tn.w);                                    // (deep in the ear)
          #endif
          }
          if (part < 4) tc.rgb = birdDress(tc.rgb, vB.w);
          #ifdef DOG
          if (part < 4) { tc.rgb = mix(vec3(dot(tc.rgb, vec3(0.3, 0.6, 0.1))), tc.rgb, 0.86); tc.rgb = mix(tc.rgb, vec3(0.46, 0.415, 0.35) * (0.42 + 1.6 * dot(tc.rgb, vec3(0.333))), vD.x * (0.18 + 0.62 * clamp(0.5 + 3.0 * (tn.y - 0.5), 0.0, 1.0)) * (1.0 - smoothstep(0.35, 0.55, tn.z))); }          // (duller in the light of the map) grey hairs in the face of an old one
          #endif
          diffuseColor = vec4(tc.rgb * vB.z, tc.a);`).replace("#include <roughnessmap_fragment>","float roughnessFactor = birdRough;").replace("#include <normal_fragment_begin>",`
          vec3 bN = normalize(vNormal), bU = normalize(vBU);
          vec3 geoN = bN;
          vec2 sl = (tn.xy * 2.0 - 1.0) * (eye ? 0.0 : 1.0 / (1.0 + 0.25 * mip));
          vec3 bV = cross(bN, bU);
          #ifdef BEAST
          if (vSide < 0.0) bV = -bV;
          #endif
          vec3 normal = normalize(bN * sqrt(max(0.05, 1.0 - dot(sl, sl))) + bU * sl.x + bV * sl.y);
          if (thin && !gl_FrontFacing) { normal = -normal; geoN = -geoN; }
          vec3 nonPerturbedNormal = geoN;
          birdN = normal; birdAo = tn.w; birdSoft = eye || part >= 5 ? 0.0 : 0.35;
          #ifdef BEAST
          birdThin = thin ? fract(birdLook(2).w) : part == 2 ? 0.30 : 0.0; if (thin && gl_FrontFacing) birdAo = 0.5 + 0.5 * tn.w; if (part == 5) birdSoft = 0.1;
          #else
          birdThin = thin ? 0.72 : part == 2 ? 0.16 : 0.0;
          #endif`),sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_maps>","").replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
          ${beast?"material.specularColor = vec3(mix(0.022, 0.05, birdGl)); material.specularF90 = mix(0.25, 1.0, birdGl);":"material.specularColor = mix(vec3(0.035), birdLook(2).rgb * 0.42, birdGl); material.specularF90 = 0.6;"}`),this.shade?.(sh)},m.customProgramCacheKey=()=>`${key}-${far?"far":"near"}`;let d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide,...far?{}:{alphaTest:.45}});return d.defines=kind,d.onBeforeCompile=sh=>{Object.assign(sh.uniforms,this.uniforms),sh.vertexShader=sh.vertexShader.replace("#include <common>",`#include <common>
${vert}`).replace("#include <begin_vertex>",`${PLACE2.replace("vec3 objectNormal","vec3 birdNo")}
vBU = vec3(0.0); vec3 transformed = iR.w < 0.0 ? vec3(0.0, -9999.0, 0.0) : birdAt;`),sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
precision highp sampler2DArray; uniform sampler2DArray tBirdC; flat varying vec4 vB; varying vec2 vT; varying vec3 vBU;`).replace("#include <map_fragment>",far?"":"if (vB.x > 0.5 && vB.x < 3.5) diffuseColor.a = texture(tBirdC, vec3(vT, vB.y)).a;")},d.customProgramCacheKey=()=>`${key}-depth-${far?"far":"near"}`,m.userData.depthMaterial=d,m}dispose(){for(let l of this.geo.values())for(let g of l)g?.dispose();for(let t of[this.tC,this.tN,this.tPose,this.tLook])t?.dispose();for(let m of[this.near,this.far])m?.userData.depthMaterial.dispose(),m?.dispose()}};import*as THREE2 from"three";var SWIM={"ca-linh":{wave:[.012,-.045,.125],k:1.05,beat:2.6,ripple:0},"me-vinh":{wave:[.012,-.055,.125],k:1,beat:1.9,ripple:0},"he-do":{wave:[.012,-.055,.125],k:1,beat:2,ripple:0},"ca-ho":{wave:[.008,-.04,.095],k:.9,beat:.55,ripple:0},"tra-dau":{wave:[.008,-.04,.105],k:.95,beat:.5,ripple:0},"ba-sa":{wave:[.01,-.04,.11],k:1,beat:1,ripple:0},"that-lat":{wave:[.004,-.01,.04],k:.8,beat:1,ripple:.016},"ca-loc":{wave:[.02,-.03,.12],k:1.35,beat:.8,ripple:.006},"ro-dong":{wave:[.01,-.04,.11],k:1,beat:1.4,ripple:0},"ca-bong":{wave:[.012,-.03,.105],k:1.1,beat:.8,ripple:0},"ca-tre":{wave:[.022,-.02,.115],k:1.45,beat:1,ripple:.008},"ca-heo":{wave:[.018,-.04,.125],k:1.2,beat:1.8,ripple:0},"ca-chot":{wave:[.012,-.045,.125],k:1.1,beat:1.8,ripple:0},"bay-trau":{wave:[.01,-.04,.1],k:1,beat:2.2,ripple:.012}},FishKit=class{constructor(names,{base=new URL("../",import.meta.url).href,small=!1}={}){Object.assign(this,{names,base,small}),this.layer=new Map(names.map((n,i)=>[n,i])),this.geo=new Map}async load(renderer,job=soon){let j=await(await fetch(this.base+"models/animals/fish.json")).json();this.species=j.species;let w=this.small?512:1024,h=w/2,n=this.names.length,gl=renderer.getContext(),dir=this.base+"textures/animals/"+(this.small?"s/":""),make=srgb=>Object.assign(new THREE2.DataArrayTexture(null,w,h,n),{format:THREE2.RGBAFormat,type:THREE2.UnsignedByteType,minFilter:THREE2.LinearMipmapLinearFilter,magFilter:THREE2.LinearFilter,generateMipmaps:!0,anisotropy:4,colorSpace:srgb?THREE2.SRGBColorSpace:THREE2.NoColorSpace,needsUpdate:!0});this.tC=make(!0),this.tN=make(!1);for(let t of[this.tC,this.tN])t.source.dataReady=!1,await job(()=>renderer.initTexture(t));let open=tex=>{renderer.state.activeTexture(gl.TEXTURE0),renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,renderer.properties.get(tex).__webglTexture)},bitmap=async file=>createImageBitmap(await fetchBuffer(file,1,"blob"),{premultiplyAlpha:"none",colorSpaceConversion:"none"}),put=(tex,b,i)=>{open(tex),gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!1),gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE),gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,w,h,1,gl.RGBA,gl.UNSIGNED_BYTE,b),renderer.state.unbindTexture(),b.close()};await Promise.all(this.names.map(async(s,i)=>{let[c,m,r]=await Promise.all([bitmap(`${dir}${s}-c.webp`),bitmap(`${dir}${s}-n.webp`),fetchBuffer(`${this.base}models/animals/${s}.bin.gz`,1,"gzip").then(buf=>work({set:"fish",name:s,d:this.species[s],buf},job))]);await job(()=>put(this.tC,c,i)),await job(()=>put(this.tN,m,i)),this.unpack(s,r.lods)}));for(let t of[this.tC,this.tN])await job(()=>{open(t),gl.generateMipmap(gl.TEXTURE_2D_ARRAY),renderer.state.unbindTexture()});let iris=this.names.map(s=>this.species[s].iris.map(c=>new THREE2.Color("#"+c)));return this.iris=[iris.map(c=>c[0]),iris.map(c=>c[1])],this}unpack(name,lods){this.geo.set(name,lods.map(l=>{let g=new THREE2.InstancedBufferGeometry;return g.setAttribute("position",new THREE2.BufferAttribute(l.p,3)),g.setAttribute("aT",new THREE2.BufferAttribute(l.uv,2,!0)),g.setAttribute("normal",new THREE2.BufferAttribute(l.nn,4,!0)),g.setAttribute("aU",new THREE2.BufferAttribute(l.uu,4,!0)),g.setAttribute("aK",new THREE2.BufferAttribute(l.k,4,!0)),g.setIndex(new THREE2.BufferAttribute(l.idx,1)),staticAnimal(g),g}))}geometry(name,lod){let s=this.geo.get(name)[lod],g=new THREE2.InstancedBufferGeometry;for(let k in s.attributes)g.setAttribute(k,s.attributes[k]);return g.setIndex(s.index),g.boundingSphere=s.boundingSphere,g}uniforms(){return{tFishC:{value:this.tC},tFishN:{value:this.tN},uIrisA:{value:this.iris[0]},uIrisB:{value:this.iris[1]}}}swimUniforms(name){let w=SWIM[name];return{uFishL:{value:this.species[name].sl},uFishWave:{value:new THREE2.Vector4(...w.wave,w.k)},uFishRipple:{value:w.ripple},uFishLayer:{value:this.layer.get(name)},uFishRough:{value:this.species[name].rough??.3}}}dispose(){for(let l of this.geo.values())for(let g of l)g.dispose();this.tC?.dispose(),this.tN?.dispose()}},FISH_SWIM=`
uniform vec4 uFishWave; uniform float uFishRipple;
// p, n, u: point, normal, direction to the tail; k: part, flex, phase, side; phase of the tail beat (radians); amp 0..2; bend: turning (+ left)
void fishSwim(inout vec3 p, inout vec3 n, inout vec3 u, vec4 k, float L, float phase, float amp, float bend, float t) {
  float fx = k.y / 255.0, ph = k.z / 255.0, side = k.w > 0.5 ? -1.0 : 1.0;
  float s = 0.5 - p.z / L, q = max(s, 0.0);
  if (k.x > 0.5 && k.x < 1.5) p.x += L * uFishRipple * fx * (0.35 + 0.65 * amp) * sin(ph * 34.0 - t * 9.0);     // long fins ripple
  if (k.x > 2.5 && k.x < 3.5) {                                                                                 // paired fins fan
    float f = sin(t * 2.6 + ph * 9.0 + side * 0.6 + phase * 0.13);
    p.x += side * fx * L * 0.030 * f; p.y += fx * L * 0.022 * (f - 0.3);
  }
  if (k.x > 4.5) { p.x += side * fx * fx * L * 0.05 * sin(t * 1.9 + ph * 21.0 + fx * 3.0); p.y += fx * fx * L * 0.035 * sin(t * 1.4 + ph * 33.0 + fx * 4.0); }
  float K = 6.28318 * uFishWave.w;
  float A = (uFishWave.x + uFishWave.y * q + uFishWave.z * q * q) * amp, dA = (uFishWave.y + 2.0 * uFishWave.z * q) * amp;
  float sn = sin(K * s - phase), cs = cos(K * s - phase);
  float c = s - 0.32;
  float off = A * sn + bend * c * c * 0.55, slope = dA * sn + A * K * cs + bend * c * 1.10;                       // sideways, in lengths
  float inv = 1.0 / sqrt(1.0 + slope * slope);
  vec3 T = vec3(slope, 0.0, -1.0) * inv, S = vec3(1.0, 0.0, slope) * inv;                                        // towards the tail, sideways
  p = vec3(off * L + p.x * S.x, p.y, p.z + p.x * S.z);
  n = n.x * S + vec3(0.0, n.y, 0.0) - n.z * T;
  u = u.x * S + vec3(0.0, u.y, 0.0) - u.z * T;
}
mat3 fishTurn(vec3 d, float roll) {
  vec3 X = normalize(vec3(d.z, 0.0, -d.x) + vec3(1e-5, 0.0, 0.0)), Y = cross(d, X);
  float c = cos(roll), s = sin(roll);
  return mat3(X * c + Y * s, Y * c - X * s, d);
}`,FISH_SKIN=`
precision highp sampler2DArray;
uniform sampler2DArray tFishC, tFishN; uniform vec3 uIrisA[IRIS], uIrisB[IRIS]; uniform float uFishRough;
struct Skin { vec3 col; float alpha, silver, rough, ao, thin; vec3 n; };
Skin fishSkin(vec2 T, vec4 k, vec3 N, vec3 U, float layer, float fd) {
  Skin s = Skin(vec3(0.0), 1.0, 0.0, 0.3, 1.0, 0.0, vec3(0.0, 1.0, 0.0)); N = normalize(N); U = normalize(U);
  vec4 c = texture(tFishC, vec3(T, layer)), n = texture(tFishN, vec3(T, layer)); vec2 e = T * 2.0 - 1.0; float r = length(e), w = fwidth(r);
  if (k.x > 3.5 && k.x < 4.5) {                                    // eye: dark pupil, shining iris, clear cover
    int i = int(layer + 0.5);
    vec3 iris = mix(uIrisA[i], uIrisB[i], smoothstep(0.55, 0.98, r));
    iris = mix(vec3(dot(iris, vec3(0.34, 0.50, 0.16))), iris, 0.60) * mix(1.02, 0.34, smoothstep(-0.45, 0.75, e.y));      // darker under the brow
    s.col = mix(vec3(0.004), iris, smoothstep(0.53 - w, 0.53 + w, r)); s.col *= 1.0 - 0.75 * smoothstep(0.90, 1.0, r);
    s.alpha = 1.0; s.silver = 0.35 * smoothstep(0.50, 0.56, r); s.rough = 0.08; s.ao = 1.0; s.thin = 0.0; s.n = N;
  } else {
    bool fin = k.x > 0.5 && k.x < 3.5;
    if (!gl_FrontFacing && fin) N = -N;
    float hand = k.w > 0.5 && k.x < 0.5 ? 1.0 : -1.0;
    vec3 V = cross(N, U) * hand;
    vec2 sl = n.xy * 2.0 - 1.0; float bare = 1.0;
    if (fin) { bare = clamp(sl.x, 0.0, 1.0); sl.x = 0.0; }            // the tail's root carries the body's scales (scripts/animals/fish.py)
    s.n = normalize(N + U * sl.x * 0.9 + V * sl.y * 0.9);
    s.col = c.rgb; s.alpha = fin ? c.a : 1.0; s.silver = n.z; s.ao = n.w; s.rough = mix(0.45, uFishRough, bare); s.thin = 1.0 - bare;
  }
  return s;
}`;export{room,filler,SKIN,BirdKit,SWIM,FishKit,FISH_SWIM,FISH_SKIN};
