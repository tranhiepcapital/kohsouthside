import"./quick.js";
import{GLOBALS}from"./chunk-5VY42IJS.js";import*as THREE from"three";var FaunaEffects=class{constructor(mobile){let g=new THREE.PlaneGeometry(1,1,2,2);g.rotateX(-Math.PI/2),this.events=new THREE.InstancedBufferAttribute(new Float32Array((mobile?8:48)*2),2),g.setAttribute("aEvent",this.events);let mat=new THREE.ShaderMaterial({transparent:!0,forceSinglePass:!0,depthWrite:!1,side:THREE.DoubleSide,vertexShader:`attribute vec2 aEvent; varying vec2 vUv; varying vec2 vEvent; varying vec2 vP; varying vec3 vTo;
#include <common>
#include <logdepthbuf_pars_vertex>
      void main(){vUv=uv;vEvent=aEvent;vec3 p=position;vP=p.xz*2.;p.y+=vEvent.y*.45*max(0.,1.-vEvent.x*5.)*exp(-length(p.xz)*18.);vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vTo=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
      }`,uniforms:{uNight:GLOBALS.uNight},fragmentShader:`uniform vec4 uNight;varying vec2 vUv;varying vec2 vEvent;varying vec2 vP;varying vec3 vTo;
#include <logdepthbuf_pars_fragment>
      void main(){
#include <logdepthbuf_fragment>
      float d=length(vP),t=vEvent.x;vec2 o=vP/max(d,1e-3);vec3 V=normalize(vTo);vec2 e=V.xz/max(length(V.xz),1e-3);
      float x=d-(.12+t*.74),wave=exp(-x*x/.0085)*sin(x*62.)+.5*exp(-(x+.2)*(x+.2)/.007)*sin((x+.2)*70.);
      wave*=.80+.20*sin(atan(o.y,o.x)*3.+t*5.);
      float side=dot(o,e),s=wave*(side*mix(.40,1.,1.-V.y)+.16),fade=(1.-t)*(1.-t*.35)*smoothstep(1.,.84,d)*smoothstep(0.,.05,t);
      float spray=exp(-d*20.)*max(0.,1.-t*5.)*vEvent.y*.48;
      float a=clamp(abs(s)*fade*.62+spray,0.,.8);if(a<.012)discard;
      vec3 c=mix(vec3(.17,.125,.075),vec3(.66,.69,.60),s*fade<0.&&spray<.02?1.:spray>.02?1.:0.);
      gl_FragColor=vec4(c*max(uNight.y*uNight.y*uNight.y,.03),a); #include <tonemapping_fragment>
      #include <colorspace_fragment>}`});mat.fragmentShader=mat.fragmentShader.replace("; #include",`;
#include`),this.mesh=new THREE.InstancedMesh(g,mat,mobile?8:48),this.mesh.name="fauna-surface-rings",this.mesh.count=0,this.mesh.frustumCulled=!1,this.mesh.userData.noShadow=!0,this.mesh.userData.noReflect=!0,this.mesh.userData.fauna=!0,this.capacity=mobile?8:48,this.dummy=new THREE.Object3D,this.count=0}reset(){this.count=0}emit(x,h,n,t,splash=0,size=splash?2:1.1){if(this.count>=this.capacity)return;let i=this.count++;this.dummy.position.set(x,h+.045,-n),this.dummy.scale.setScalar(size),this.dummy.updateMatrix(),this.mesh.setMatrixAt(i,this.dummy.matrix),this.events.setXY(i,t,splash)}finish(){this.mesh.count=this.count,this.mesh.visible=this.count>0,this.count&&(this.mesh.instanceMatrix.needsUpdate=!0,this.events.needsUpdate=!0)}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose(),this.mesh.dispose()}};export{FaunaEffects};
