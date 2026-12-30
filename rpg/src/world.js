import*as THREE from'three';import{mergeGeometries,mergeVertices}from'three/examples/jsm/utils/BufferGeometryUtils.js';
export const SIZE=480,SEG=170,HALF=SIZE/2,WATER=0;
export const P={town:[0,0],lake:[100,55],mine:[30,-158],cave:[212,212],captain:[4,7],shop:[-13.5,3],
 crystals:[[52,78],[-70,38],[-128,-30],[76,-92],[-40,-104]],beacons:[[-122,66],[128,-52],[-78,-138]]};
const C=THREE.MathUtils.clamp,ss=THREE.MathUtils.smoothstep,mix=THREE.MathUtils.lerp;
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let k=0;k<o;k++){s+=a*noise(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const dist=(x,z,p)=>Math.hypot(x-p[0],z-p[1]);
function rawH(x,z){
 const r=Math.hypot(x,z);let h=1.5+fbm(x*.014+40,z*.014+40)*13;
 const rid=1-Math.abs(fbm(x*.011+5,z*.011+80,5)*2-1);h+=ss(r,172,250)*(26+rid*75);
 h=mix(3.2,h,ss(r,32,62));
 const dl=dist(x,z,P.lake)*(1+.25*(noise(x*.05,z*.05)-.5));h=mix(-4.5,h,ss(dl,20,54));
 const dm=dist(x,z,P.mine);h+=ss(-z,166,186)*ss(60-Math.abs(x-30),0,40)*22;h=mix(6,h,ss(dm,13,30)*1);
 if(z<-166&&Math.abs(x-30)<22)h=Math.max(h,6+ss(-z,166,172)*16);
 for(const b of P.beacons){h=mix(Math.max(2.5,rawB(b)),h,ss(dist(x,z,b),5,14))}h=mix(5,h,ss(dist(x,z,P.cave),21,27));return h}
const bc=new Map();function rawB(b){if(!bc.has(b))bc.set(b,2+fbm(b[0]*.014+40,b[1]*.014+40)*13);return bc.get(b)}
const N=SEG+1,CELL=SIZE/SEG,grid=new Float32Array(N*N);
for(let j=0;j<N;j++)for(let i=0;i<N;i++)grid[j*N+i]=rawH(i*CELL-HALF,j*CELL-HALF);
export function ground(x,z){const u=C((x+HALF)/CELL,0,SEG-.001),v=C((z+HALF)/CELL,0,SEG-.001),i=u|0,j=v|0,f=u-i,g=v-j,a=grid[j*N+i],d=grid[j*N+i+1],b=grid[(j+1)*N+i],c=grid[(j+1)*N+i+1];
 return f+g<1?a+(d-a)*f+(b-a)*g:c+(b-c)*(1-f)+(d-c)*(1-g)}
export const slope=(x,z)=>Math.hypot(ground(x+1,z)-ground(x-1,z),ground(x,z+1)-ground(x,z-1))/2;
const roads=[[P.town,P.mine],[P.town,[62,40]],[P.town,P.beacons[0]],[P.town,P.beacons[1]],[P.town,P.beacons[2]]];
export const inCave=(x,z)=>dist(x,z,P.cave)<30;
export function dirt(x,z){if(inCave(x,z))return 1;let d=1e9;const wx=x+(noise(x*.05,z*.05)-.5)*16*ss(Math.hypot(x,z),20,60),wz=z+(noise(x*.05+9,z*.05+9)-.5)*16*ss(Math.hypot(x,z),20,60);
 for(const[a,b]of roads){const dx=b[0]-a[0],dz=b[1]-a[1],t=C(((wx-a[0])*dx+(wz-a[1])*dz)/(dx*dx+dz*dz),0,1);d=Math.min(d,Math.hypot(wx-a[0]-dx*t,wz-a[1]-dz*t))}
 const n=noise(x*.35,z*.35);let v=1-ss(d+n*1.6,1.6,3.6);v=Math.max(v,1-ss(Math.hypot(x*.62,z)+n*4,12,19));v=Math.max(v,1-ss(dist(x,z,P.mine)+n*4,11,17));
 for(const b of P.beacons)v=Math.max(v,1-ss(dist(x,z,b)+n*2,4,7));v=Math.max(v,1-ss(ground(x,z)+n*.6,.6,1.5));return v}
// colliders
const cols=new Map(),key=(x,z)=>Math.floor(x/8)*1000+Math.floor(z/8);
function addC(c){const R=c.r||0,a=c.r?[c.x-R,c.x+R,c.z-R,c.z+R]:[c.x0,c.x1,c.z0,c.z1];for(let i=Math.floor(a[0]/8);i<=Math.floor(a[1]/8);i++)for(let j=Math.floor(a[2]/8);j<=Math.floor(a[3]/8);j++){const k=i*1000+j;(cols.get(k)||cols.set(k,[]).get(k)).push(c)}}
export function collide(p,r){for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const c of cols.get(key(p.x+a*8,p.z+b*8))||[]){
  if(c.r){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m&&d>1e-4){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m}}
  else{const nx=C(p.x,c.x0,c.x1),nz=C(p.z,c.z0,c.z1),dx=p.x-nx,dz=p.z-nz,d=Math.hypot(dx,dz);if(d<r){if(d>1e-4){p.x=nx+dx/d*r;p.z=nz+dz/d*r}else{const e=[p.x-c.x0,c.x1-p.x,p.z-c.z0,c.z1-p.z],m=Math.min(...e);if(m==e[0])p.x=c.x0-r;else if(m==e[1])p.x=c.x1+r;else if(m==e[2])p.z=c.z0-r;else p.z=c.z1+r}}}}
 if(inCave(p.x,p.z)){const dx=p.x-P.cave[0],dz=p.z-P.cave[1],d=Math.hypot(dx,dz),m=16.5-r;if(d>m){p.x=P.cave[0]+dx/d*m;p.z=P.cave[1]+dz/d*m}return}
 const R=Math.hypot(p.x,p.z);if(R>196){p.x*=196/R;p.z*=196/R}}
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
export const time={value:0};
const flt=g=>{g=g.clone();for(const k of['position','normal','uv']){const a=g.attributes[k];if(!a)continue;const n=a.itemSize,f=new Float32Array(a.count*n);for(let i=0;i<a.count;i++)for(let j=0;j<n;j++)f[i*n+j]=a.getComponent(i,j);g.setAttribute(k,new THREE.BufferAttribute(f,n))}g.deleteAttribute('tangent');return g};
const two=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')},twoM=m=>{m.onBeforeCompile=two;return m};
const wind=(m,amp,extra='')=>{m.onBeforeCompile=s=>{two(s);s.uniforms.uT=time;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec3 ip=vec3(0.);
 #ifdef USE_INSTANCING
 ip=instanceMatrix[3].xyz;
 #endif
 float k=${amp};transformed.x+=k*(sin(uT*1.6+ip.x*.3+position.y*3.)+.4*sin(uT*4.1+ip.z+position.x*5.));transformed.z+=k*.6*cos(uT*1.3+ip.z*.3+position.x*3.);}${extra}`)};return m};
export function build(scene,A,ren){
 const W={};
 // terrain
 const g=new THREE.PlaneGeometry(SIZE,SIZE,SEG,SEG);g.rotateX(-Math.PI/2);const pa=g.attributes.position;for(let i=0;i<N*N;i++)pa.setY(i,grid[i]);g.computeVertexNormals();
 const MS=512,md=new Uint8Array(MS*MS*4),mini=document.createElement('canvas');mini.width=mini.height=MS;const mc=mini.getContext('2d'),mi=mc.createImageData(MS,MS);
 for(let j=0;j<MS;j++)for(let i=0;i<MS;i++){const x=(i+.5)/MS*SIZE-HALF,z=(j+.5)/MS*SIZE-HALF,d=dirt(x,z),h=ground(x,z),k=(j*MS+i)*4;md[k]=d*255;md[k+1]=noise(x*.03,z*.03)*255;md[k+2]=C(-h/4.4,0,1)*255;md[k+3]=255;
  const sh=C(1+(ground(x+2,z)-h)*.16,.55,1.35),c=h<WATER?[52,104,122]:h>26?[120,112,102]:d>.5?[176,138,92]:[88,106,52];for(let q=0;q<3;q++)mi.data[k+q]=c[q]*(h<0?1:sh);mi.data[k+3]=255}
 mc.putImageData(mi,0,0);W.mini=mini;
 const mask=new THREE.DataTexture(md,MS,MS);mask.magFilter=mask.minFilter=THREE.LinearFilter;mask.needsUpdate=true;
 const rep=(t,s=1)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(s)t.colorSpace=THREE.SRGBColorSpace;return t};
 rep(A.tex.grassc);rep(A.tex.dirtc);rep(A.tex.dirtn,0);
 const tm=new THREE.MeshStandardMaterial({roughness:.95,metalness:0,envMapIntensity:.6});
 tm.onBeforeCompile=s=>{Object.assign(s.uniforms,{tG:{value:A.tex.grassc},tD:{value:A.tex.dirtc},tN:{value:A.tex.dirtn},tM:{value:mask}});
  s.vertexShader='varying vec3 wP;varying vec3 wN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;wN=normal;');
  s.fragmentShader='varying vec3 wP;varying vec3 wN;uniform sampler2D tG,tD,tN,tM;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec4 mk=texture2D(tM,wP.xz/${SIZE}.+.5);vec3 gr=texture2D(tG,wP.xz*.13).rgb;gr=mix(gr,texture2D(tG,wP.zx*.031).rgb,.45);gr=mix(vec3(dot(gr,vec3(.3,.6,.1))),gr,.42)*mix(vec3(.95,.98,.5),vec3(1.65,1.3,.68),smoothstep(.25,.75,mk.g));
   vec3 dd=texture2D(tD,wP.xz*.16).rgb*vec3(1.25,1.08,.86);
   vec3 an=abs(normalize(wN));vec3 rk=(texture2D(tD,wP.zy*.07).rgb*an.x+texture2D(tD,wP.xy*.07).rgb*an.z+texture2D(tD,wP.xz*.07).rgb*an.y)/(an.x+an.y+an.z);rk=mix(vec3(dot(rk,vec3(.33))),rk,.35)*1.15;rk*=.75+.5*texture2D(tD,wP.xy*.012+wP.z*.01).g*1.6;
   float dt=smoothstep(.25,.65,mk.r+(gr.g-.3)*.5);float st=smoothstep(.72,.55,normalize(wN).y+(gr.g-.3)*.15);st=max(st,smoothstep(34.,48.,wP.y+gr.g*8.));
   vec3 co=mix(mix(gr,dd,dt),rk,st);co=mix(co,vec3(.86,.9,.96),smoothstep(62.,72.,wP.y+rk.r*14.)*smoothstep(.45,.7,normalize(wN).y));
   co*=mix(.45,1.,smoothstep(-.6,.5,wP.y));diffuseColor.rgb*=co;`).replace('#include <normal_fragment_maps>',`
   {vec3 nn=texture2D(tN,wP.xz*.16).xyz*2.-1.;float a=max(dt,st)*.9+.25;vec3 wn=normalize(wN+vec3(nn.x,0.,nn.y)*a);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)};
 const ter=new THREE.Mesh(g,tm);ter.receiveShadow=true;scene.add(ter);
 // water
 rep(A.tex.watern,0);const wm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.07,metalness:0,transparent:true,envMapIntensity:1.7});
 wm.onBeforeCompile=q=>{Object.assign(q.uniforms,{tW:{value:A.tex.watern},tM:{value:mask},uT:time});q.vertexShader='varying vec3 wP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');
  q.fragmentShader='varying vec3 wP;uniform sampler2D tW,tM;uniform float uT;\n'+q.fragmentShader.replace('#include <map_fragment>',`
   float dp=texture2D(tM,wP.xz/${SIZE}.+.5).b;vec2 w1=texture2D(tW,wP.xz*.11+vec2(uT*.018,uT*.011)).xy*2.-1.,w2=texture2D(tW,wP.zx*.047-vec2(uT*.009,uT*.014)).xy*2.-1.,w3=texture2D(tW,wP.xz*.31+vec2(-uT*.03,uT*.024)).xy*2.-1.;vec2 wv=w1*.5+w2*.6+w3*.3;
   float dd=clamp(dp+wv.x*.012,0.,1.);diffuseColor.rgb=mix(vec3(.10,.30,.27),vec3(.012,.075,.095),smoothstep(.0,.6,dd));diffuseColor.a=mix(.12,.93,smoothstep(.0,.34,dd));
   float fo=smoothstep(.07,.012,abs(dp-.035-.022*sin(uT*.8+wP.x*.25+wP.z*.2)))*smoothstep(.05,.45,w3.x+w1.y+.35);diffuseColor=mix(diffuseColor,vec4(.8,.86,.84,.85),fo*.75);`)
   .replace('#include <normal_fragment_maps>','{float ds=length(vViewPosition);normal=normalize((viewMatrix*vec4(normalize(vec3(wv.x*.34,1.,wv.y*.34)*vec3(1.,1.+ds*.02,1.)),0.)).xyz);}')};
 const wat=new THREE.Mesh(new THREE.PlaneGeometry(150,150),wm);wat.rotation.x=-Math.PI/2;wat.position.set(P.lake[0],WATER,P.lake[1]);wat.receiveShadow=true;scene.add(wat);
 // trees
 const dec=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
 const geo=o=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(dec(o.p,Int16Array),v=>v/16000),3));b.setAttribute('normal',new THREE.BufferAttribute(dec(o.n,Int8Array),3,true));b.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(dec(o.u,Int16Array),v=>v/32767*o.um),2));b.setIndex(new THREE.BufferAttribute(dec(o.i,Uint16Array),1));return b};
 const kinds={pine:['pine',13,'pine',0xd6e6c8],oak:['oak',11,'oak',0xdfe0a8],aspen:['birch',12,'aspen',0xffd48a]};const R=rng(77),list={pine:[],oak:[],aspen:[]};
 for(let t=0;t<9000&&list.pine.length+list.oak.length+list.aspen.length<900;t++){const a=R()*6.283,r=Math.sqrt(R())*205,x=Math.cos(a)*r,z=Math.sin(a)*r,h=ground(x,z);
  if(r<44||h<1.2||h>34||slope(x,z)>.75||dirt(x,z)>.15||dist(x,z,P.mine)<20)continue;let ok=1;for(const c of[...P.crystals,...P.beacons])if(dist(x,z,c)<7)ok=0;if(!ok)continue;
  const f=noise(x*.022+3,z*.022+7)+(x<-60?.22:0)+(r>165?.25:0);if(R()>ss(f,.42,.75))continue;
  const k=x<-40||h>14?(R()<.85?'pine':'aspen'):dist(x,z,P.lake)<75?(R()<.6?'aspen':'oak'):(R()<.5?'oak':'pine');const s=kinds[k][1]*(.7+R()*.6);
  if(list[k].some(o=>Math.hypot(o.x-x,o.z-z)<4))continue;list[k].push({x,y:h-.2,z,s,r:R()*6.28,c:.75+R()*.4});addC({x,z,r:.35})}
 W.trees=[];const bakeS=new THREE.Scene(),bakeC=new THREE.OrthographicCamera(-.5,.5,1.02,-.02,-3,3);
 for(const k in kinds){const[bk,,lf,tint]=kinds[k],gb=geo(A.trees[k].b),gl=geo(A.trees[k].l);rep(A.tex['bark_'+bk]);rep(A.tex['barkn_'+bk],0);const lt=A.tex['leaf_'+lf];lt.colorSpace=THREE.SRGBColorSpace;
  const mb=new THREE.MeshStandardMaterial({map:A.tex['bark_'+bk],normalMap:A.tex['barkn_'+bk],roughness:1,envMapIntensity:.4});const ml=wind(new THREE.MeshLambertMaterial({map:lt,alphaTest:.45,side:THREE.DoubleSide,color:tint}),'.006*position.y');
  const ms=[new THREE.MeshBasicMaterial({map:mb.map,color:0x999999}),new THREE.MeshBasicMaterial({map:lt,alphaTest:.35,side:THREE.DoubleSide,color:tint})];const rt=new THREE.WebGLRenderTarget(256,256,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  bakeS.clear();bakeS.add(new THREE.Mesh(gb,ms[0]),new THREE.Mesh(gl,ms[1]));ren.setRenderTarget(rt);ren.setClearColor(0x18200e,0);ren.clear();ren.render(bakeS,bakeC);ren.setRenderTarget(null);
  const q=new THREE.PlaneGeometry(1,1.04);q.translate(0,.5,0);const q2=q.clone().rotateY(Math.PI/2),ig=mergeGeometries([q,q2]);const nn=ig.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,ig.attributes.position.getX(i)*.8,.75,ig.attributes.position.getZ(i)*.8);
  const im=twoM(new THREE.MeshLambertMaterial({map:rt.texture,alphaTest:.4,side:THREE.DoubleSide}));const L=list[k],far=new THREE.InstancedMesh(ig,im,L.length),nb=new THREE.InstancedMesh(gb,mb,40),nl=new THREE.InstancedMesh(gl,ml,40);
  for(const m of[nb,nl]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false}far.frustumCulled=false;scene.add(far,nb,nl);W.trees.push({L,far,nb,nl})}
 const col=new THREE.Color();let nearN=30;
 W.trees.upd=(px,pz)=>{for(const T of W.trees){const o=T.L.map(t=>[Math.hypot(t.x-px,t.z-pz),t]).sort((a,b)=>a[0]-b[0]);let f=0,n=0;for(const[d,t]of o){Q.setFromAxisAngle(UP,t.r);M4.compose(V.set(t.x,t.y,t.z),Q,S.setScalar(t.s));col.setScalar(t.c);if(n<nearN&&d<46){T.nb.setMatrixAt(n,M4);T.nl.setMatrixAt(n,M4);T.nl.setColorAt(n,col);n++}else{T.far.setMatrixAt(f,M4);T.far.setColorAt(f,col);f++}}
   T.far.count=f;T.nb.count=T.nl.count=n;for(const m of[T.far,T.nb,T.nl]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}};
 // grass
 const gm0=A.glb.grass.scene.getObjectByProperty('isMesh',true),gg=flt(gm0.geometry);gm0.updateWorldMatrix(true,false);gg.applyMatrix4(gm0.matrixWorld);gg.computeBoundingBox();const gh=gg.boundingBox.max.y-gg.boundingBox.min.y;gg.translate(0,-gg.boundingBox.min.y,0);gg.scale(1/gh,1/gh,1/gh);{const n=gg.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0)}
 const GN=9000,gmat=wind(new THREE.MeshLambertMaterial({map:gm0.material.map,alphaTest:.4,side:THREE.DoubleSide}),'.12*position.y*position.y');const gr=new THREE.InstancedMesh(gg,gmat,GN);gr.frustumCulled=false;gr.receiveShadow=true;scene.add(gr);let gd=1;
 const fl0=[];A.glb.flower.scene.updateWorldMatrix(true,true);A.glb.flower.scene.traverse(o=>{if(o.isMesh)fl0.push([flt(o.geometry).applyMatrix4(o.matrixWorld),o.material])});const bb=new THREE.Box3();fl0.forEach(([q])=>{q.computeBoundingBox();bb.union(q.boundingBox)});const fs=.5/(bb.max.y-bb.min.y),fl=fl0.map(([q,m])=>{q.scale(fs,fs,fs);const i=new THREE.InstancedMesh(q,twoM(new THREE.MeshLambertMaterial({map:m.map,color:m.color,side:2,alphaTest:.4})),260);i.frustumCulled=false;scene.add(i);return i});
 W.grass=(px,pz)=>{let n=0,fn=0;const c=2,Rr=30,ci=Math.floor(px/c),cj=Math.floor(pz/c),q=Math.ceil(Rr/c),per=Math.round(13*gd);
  for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++){const d=Math.hypot(i,j)*c;if(d>Rr)continue;const gx=ci+i,gz=cj+j,cx=gx*c,cz=gz*c;if(ground(cx,cz)<.9||dirt(cx+1,cz+1)>.75||slope(cx,cz)>.7)continue;const m=Math.ceil(per*(1-d/Rr*.65));
   for(let k=0;k<m&&n<GN;k++){const x=cx+hash(gx*31+k,gz)*c,z=cz+hash(gx,gz*37+k)*c,w=hash(gx+k*7,gz-k*3);if(dirt(x,z)>.35)continue;const s=(.32+w*.42)*(1-ss(d,Rr*.7,Rr)*.8);Q.setFromAxisAngle(UP,w*40);M4.compose(V.set(x,ground(x,z)-.04,z),Q,S.set(s*1.1,s,s*1.1));gr.setMatrixAt(n,M4);const t=noise(x*.03,z*.03);col.setRGB(.46+t*.4,.54+t*.22,.18+w*.1);gr.setColorAt(n++,col);
    if(w>.955&&fn<260&&noise(x*.06,z*.06)>.45){M4.compose(V,Q,S.setScalar(.8+w*.4));for(const f of fl)f.setMatrixAt(fn,M4);fn++}}}
  gr.count=n;gr.instanceMatrix.needsUpdate=true;if(gr.instanceColor)gr.instanceColor.needsUpdate=true;for(const f of fl){f.count=fn;f.instanceMatrix.needsUpdate=true}};
 W.quality=l=>{gd=[1,.65,.35][l];nearN=[30,20,10][l]};
 // rocks
 const r0=A.glb.rock.scene.getObjectByProperty('isMesh',true);r0.updateWorldMatrix(true,false);const rg=flt(r0.geometry).applyMatrix4(r0.matrixWorld);rg.computeBoundingBox();rg.center();const rs=2/rg.boundingBox.getSize(V).length();rg.scale(rs,rs,rs);const rl=[];
 for(let t=0;t<3000&&rl.length<130;t++){const a=R()*6.28,r=46+R()*150,x=Math.cos(a)*r,z=Math.sin(a)*r;if(dirt(x,z)>.2&&ground(x,z)>1.5||dist(x,z,P.mine)<17)continue;const s=.5+R()*R()*3;rl.push([x,z,s]);if(s>.9)addC({x,z,r:s*.7})}
 for(const[x,z,s]of[[17,-164,5],[43,-165,5.5],[14,-155,3],[46,-155,3.4],[24,-171,5],[37,-171,5]]){rl.push([x,z,s]);addC({x,z,r:s*.75})}
 const rm=new THREE.InstancedMesh(rg,r0.material,rl.length);r0.material.envMapIntensity=.6;rl.forEach(([x,z,s],i)=>{Q.setFromEuler(new THREE.Euler(R()*.5,R()*6,R()*.5));M4.compose(V.set(x,ground(x,z)+s*.12,z),Q,S.setScalar(s));rm.setMatrixAt(i,M4)});rm.castShadow=rm.receiveShadow=true;rm.computeBoundingSphere();scene.add(rm);
 // town
 const pc=document.createElement('canvas');pc.width=pc.height=512;const x2=pc.getContext('2d'),R2=rng(5);for(let i=0;i<8;i++){const b=165+R2()*60;x2.fillStyle=`rgb(${b},${b*.97},${b*.92})`;x2.fillRect(i*64,0,64,512);for(let k=0;k<60;k++){x2.strokeStyle=`rgba(40,25,12,${R2()*.22})`;x2.lineWidth=.5+R2()*1.6;const q=i*64+R2()*62;x2.beginPath();x2.moveTo(q,0);x2.bezierCurveTo(q+R2()*8-4,170,q+R2()*8-4,340,q,512);x2.stroke()}for(let k=0;k<3;k++){x2.fillStyle='rgba(35,20,10,.4)';x2.beginPath();x2.ellipse(i*64+10+R2()*44,R2()*512,3,7,0,0,7);x2.fill()}x2.fillStyle='rgba(15,8,3,.85)';x2.fillRect(i*64,0,3,512);x2.fillRect(i*64,R2()*512,64,3)}
 const pt=rep(new THREE.CanvasTexture(pc));const bt=new THREE.CanvasTexture(pc);bt.wrapS=bt.wrapT=1000;
 const wood=[],glass=[];const CC=new THREE.Color();
 const box=(L,w,h,d,x,y,z,c,rot)=>{const b=new THREE.BoxGeometry(w,h,d),u=b.attributes.uv,n=b.attributes.normal,s=.42;for(let i=0;i<u.count;i++){const ax=Math.abs(n.getX(i))>.5?[d,h]:Math.abs(n.getY(i))>.5?[w,d]:[w,h];u.setXY(i,u.getX(i)*ax[0]*s,u.getY(i)*ax[1]*s)}
  if(rot)b.applyMatrix4(rot);b.translate(x,y,z);CC.set(c);const a=new Float32Array(u.count*3);for(let i=0;i<u.count;i++)CC.toArray(a,i*3);b.setAttribute('color',new THREE.BufferAttribute(a,3));L.push(b);return b};
 const Y=3.2,sign=(txt,w,h,x,y,z,ry)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const k=c.getContext('2d');k.fillStyle='#e8d7ae';k.fillRect(0,0,512,c.height);k.strokeStyle='#4a2a16';k.lineWidth=8;k.strokeRect(9,9,494,c.height-18);k.fillStyle='#3a1d0e';k.textAlign='center';k.textBaseline='middle';let f=c.height*.66;do{k.font=`${f}px Rye,Georgia,serif`;f-=3}while(k.measureText(txt).width>450);k.fillText(txt,256,c.height/2+4);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.9}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m)};
 const house=(cx,cz,w,d,h,c,dir,name)=>{const s=wood.length,gs=glass.length; // front = +z local
  box(wood,w,h,d,0,h/2,0,c);const fh=h+2;box(wood,w+.3,fh,.25,0,fh/2,d/2+.05,c);box(wood,w+.8,.25,.6,0,fh+.1,d/2+.05,0x6b4a30);
  const rr=new THREE.Matrix4();for(const q of[-1,1]){rr.makeRotationZ(-q*.42);box(wood,w*.58,.16,d+.5,q*w*.26,h+w*.115,-.2,0x5b4a40,rr)}box(wood,w*.5,w*.17,d-.1,0,h+w*.05,-.1,c);
  box(wood,w+.4,.22,2.4,0,.11,d/2+1.2,0x8a6a48);box(wood,w+.6,.12,2.6,0,2.95,d/2+1.25,0x6a4c34);for(let i=0;i<=3;i++){const px=-w/2+.1+i*(w-.2)/3;box(wood,.16,2.9,.16,px,1.45,d/2+2.25,0x7a5638)}
  for(const q of[-1,1])box(wood,w/3-.2,.09,.09,q*w/3,1,d/2+2.25,0x7a5638);
  box(wood,1.2,2.2,.12,0,1.3,d/2+.22,0x5a2f1b);for(const q of[-1,1]){box(wood,1.5,1.4,.1,q*w*.31,1.65,d/2+.2,0x4a3220);box(glass,.58,1.1,.12,q*w*.31-.33,1.65,d/2+.22,0xffffff);box(glass,.58,1.1,.12,q*w*.31+.33,1.65,d/2+.22,0xffffff)}
  for(const q of[-1,1])box(glass,.12,1.1,1.2,q*(w/2+.01),1.9,-d*.15,0xffffff);
  M4.makeRotationY(dir).setPosition(cx,Y,cz);for(let i=s;i<wood.length;i++)wood[i].applyMatrix4(M4);for(let i=gs;i<glass.length;i++)glass[i].applyMatrix4(M4);
  const v=new THREE.Vector3(0,h+1.05,d/2+.2).applyAxisAngle(UP,dir);sign(name,w*.72,1.15,cx+v.x,Y+v.y,cz+v.z,dir);
  const sw=Math.abs(Math.sin(dir))>.5,a=sw?d/2:w/2,b=sw?w/2:d/2;addC({x0:cx-a,x1:cx+a,z0:cz-b,z1:cz+b})};
 const H=Math.PI/2;house(-20,0,8,8,4.2,0x9c6b43,H,'ARMAZÉM');house(-9,-14,10,8,4.6,0xa3563c,0,'SALOON');house(5,-14.5,8,7,4,0x8d8577,0,'XERIFE');house(18,-13,9,7,4.4,0x7d8a78,0,'HOTEL');house(-8,16,9,7,4,0xb08a58,Math.PI,'BANCO');house(8,17,8,7,4.2,0x6f7f86,Math.PI,'CORREIO');house(24,6,8,8,4.4,0x94713f,-H,'ESTÁBULO');
 const cyl=(r1,r2,h,x,y,z,c,n=12)=>{const b=new THREE.CylinderGeometry(r1,r2,h,n);b.translate(x,y,z);CC.set(c);const a=new Float32Array(b.attributes.position.count*3);for(let i=0;i<a.length;i+=3)CC.toArray(a,i);b.setAttribute('color',new THREE.BufferAttribute(a,3));wood.push(b)};
 for(const[x,z]of[[-14.8,5.2],[-14.6,6.1],[-3,-8.3],[11.5,-9],[12.3,-9.3],[18,9.6],[2.6,11.5]]){cyl(.36,.36,.95,x,Y+.47,z,0x8a5c36);addC({x,z,r:.4})}
 cyl(2.2,2.2,3,-24,Y+8.2,-14,0x8b6340,20);cyl(.1,2.6,1.4,-24,Y+10.4,-14,0x4d4038,20);for(const a of[-1,1])for(const b of[-1,1])box(wood,.28,6.8,.28,-24+a*1.6,Y+3.4,-14+b*1.6,0x6d4c31);addC({x:-24,z:-14,r:2.2});
 W.lamps=[];for(const[x,z]of[[-12,-5.5],[1,-5.8],[13,-5],[-1,7.2],[15,10],[-12.6,9]]){box(wood,.14,3,.14,x,Y+1.5,z,0x3a2b20);box(wood,.5,.08,.5,x,Y+3.45,z,0x2a2018);box(glass,.26,.4,.26,x,Y+3.2,z,0xffffff);addC({x,z,r:.15});W.lamps.push([x,Y+3.1,z])}
 for(let i=0;i<9;i++){const x=20+i*1.8;if(i<8)for(const y of[.6,1.15])box(wood,1.8,.1,.07,x+.9,Y+y,14.5,0x7a5a3c);box(wood,.14,1.4,.14,x,Y+.7,14.5,0x6a4a30)}
 // mine
 const my=ground(30,-160);for(const q of[-1,1])box(wood,.6,5,.6,30+q*2.4,my+2.5,-164.5,0x5a3d28);box(wood,6.4,.7,.8,30,my+5.1,-164.5,0x5a3d28);sign('MINA DO ECO',4,.9,30,my+6.1,-164.2,0);
 W.portal=new THREE.Mesh(new THREE.PlaneGeometry(4.6,5),new THREE.ShaderMaterial({uniforms:{uT:time},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float uT;void main(){vec2 p=(v-.5)*2.;float a=atan(p.y,p.x),r=length(p);float s=sin(a*3.+r*9.-uT*2.)*.5+.5;gl_FragColor=vec4(mix(vec3(.01,.02,.03),vec3(.1,.75,.8),s*pow(max(0.,1.-r*.8),2.)),1.);}'}));W.portal.position.set(30,my+2.5,-164.7);scene.add(W.portal);
 // caverna
 {const[cx,cz]=P.cave,cy=ground(cx,cz),dg=new THREE.IcosahedronGeometry(19.5,14),dp=dg.attributes.position;for(let i=0;i<dp.count;i++){V.fromBufferAttribute(dp,i);const n=fbm(V.x*.22+V.y*.17+50,V.z*.22-V.y*.13+50,4);V.multiplyScalar(1.06-n*.3);V.y*=.62;dp.setXYZ(i,V.x,V.y,V.z)}const du=dg.attributes.uv;for(let i=0;i<du.count;i++)du.setXY(i,(dp.getX(i)+dp.getY(i)*.6)*.13,(dp.getZ(i)+dp.getY(i)*.6)*.13);dg.computeVertexNormals();
  const dm=new THREE.Mesh(dg,new THREE.MeshStandardMaterial({map:A.tex.dirtc,normalMap:A.tex.dirtn,color:0xa8b0b4,roughness:.9,side:THREE.BackSide,envMapIntensity:.15}));dm.position.set(cx,cy,cz);scene.add(dm);
  const p2=W.portal2=new THREE.Mesh(W.portal.geometry,W.portal.material);p2.position.set(cx,cy+2.4,cz+15.6);p2.rotation.y=Math.PI;scene.add(p2);for(const q of[-1,1])box(wood,.5,5,.5,cx+q*2.4,cy+2.5,cz+15.4,0x5a3d28);box(wood,6,.6,.6,cx,cy+5,cz+15.4,0x5a3d28);
  const cg=new THREE.ConeGeometry(.35,2.2,6),cm=new THREE.MeshStandardMaterial({color:0x3aa9a0,emissive:0x18b8aa,emissiveIntensity:.9,roughness:.15}),Rr=rng(9),cr=new THREE.InstancedMesh(cg,cm,48);for(let i=0;i<48;i++){const a=.5+(i>>2)/12*6.28,r=13.8+Rr()*2,s=.5+Rr()*1.1;Q.setFromEuler(new THREE.Euler(Rr()-.5,Rr()*6,Rr()-.5));if(Math.abs(Math.sin(a)-1)<.06)S.setScalar(.001);else S.setScalar(s);M4.compose(V.set(cx+Math.cos(a)*r+Rr()*1.4,cy+s*.7,cz+Math.sin(a)*r+Rr()*1.4),Q,S);cr.setMatrixAt(i,M4)}cr.computeBoundingSphere();scene.add(cr);
  W.caveL=[[0,6,2,0xa8f0ea],[-9,3,-8,0x3fc9ff],[0,3.4,-8.5,0xffc880]].map(([x,y,z,c])=>{const l=new THREE.PointLight(c,0,30,1.3);l.position.set(cx+x,cy+y,cz+z);scene.add(l);return l});
  const ch=W.chest=new THREE.Group(),wm3=new THREE.MeshStandardMaterial({map:pt,color:0x8a5a30,roughness:.8}),gm=new THREE.MeshStandardMaterial({color:0xd9a637,metalness:.9,roughness:.3});const bx=(par,m,w,h,d,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);par.add(o)};bx(ch,wm3,1.5,.7,.9,0,.35,0);for(const q of[-.55,.55])bx(ch,gm,.1,.72,.93,q,.35,0);const lid=W.lid=new THREE.Group();lid.position.set(0,.7,-.45);bx(lid,wm3,1.54,.28,.94,0,.14,.47);for(const q of[-.55,.55])bx(lid,gm,.1,.3,.97,q,.14,.47);bx(lid,gm,.22,.26,.06,0,.02,.96);ch.add(lid);bx(ch,new THREE.MeshStandardMaterial({color:0xffc94a,emissive:0xffa820,emissiveIntensity:.8}),1.3,.05,.7,0,.68,0);ch.position.set(cx,cy,cz-12);scene.add(ch)}
 const wmat=new THREE.MeshStandardMaterial({map:pt,bumpMap:bt,bumpScale:2.5,vertexColors:true,roughness:.92,envMapIntensity:.55});const wmesh=new THREE.Mesh(mergeGeometries(wood),wmat);wmesh.castShadow=wmesh.receiveShadow=true;scene.add(wmesh);
 W.glass=new THREE.MeshStandardMaterial({color:0x26333a,roughness:.15,metalness:.4,emissive:0xffa64a,emissiveIntensity:0});scene.add(new THREE.Mesh(mergeGeometries(glass),W.glass));

 // beacons
 W.beacons=P.beacons.map(([x,z])=>{const y=ground(x,z),G=new THREE.Group(),st=new THREE.MeshStandardMaterial({map:A.tex.dirtc,color:0xb8b0a4,roughness:1});for(const[a,b,h,q]of[[1.6,1.8,.5,.25],[.7,1,2.6,1.8],[1,.7,.4,3.2]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,8),st);m.position.y=q;m.castShadow=m.receiveShadow=true;G.add(m)}
  const fm=new THREE.MeshBasicMaterial({color:0x222222});const f=new THREE.Mesh(new THREE.OctahedronGeometry(.5),fm);f.position.y=4;f.scale.y=1.5;G.add(f);G.position.set(x,y,z);scene.add(G);addC({x,z,r:1.7});return{f,fm,x,y,z}});
 W.crystals=P.crystals.map(([x,z])=>{const y=ground(x,z),m=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshStandardMaterial({color:0xfff0b0,emissive:0xffc040,emissiveIntensity:1.8,roughness:.1}));m.scale.y=1.7;m.position.set(x,Math.max(y,0)+1.1,z);scene.add(m);return m});
 // sky
 const nc=document.createElement('canvas');nc.width=nc.height=256;const nx=nc.getContext('2d'),nd=nx.createImageData(256,256);const tn=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>hash(((a%p)+p)%p+p*7,((b%p)+p)%p);return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v)};
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){let s=0,a=.5;for(let p=4;p<=128;p*=2){s+=a*tn(i/256*p,j/256*p,p);a*=.52}const k=(j*256+i)*4;nd.data[k]=nd.data[k+1]=nd.data[k+2]=s*255;nd.data[k+3]=255}nx.putImageData(nd,0,0);const nt=new THREE.CanvasTexture(nc);nt.wrapS=nt.wrapT=1000;
 const su=W.sky={uT:time,tN:{value:nt},zen:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sun:{value:new THREE.Vector3(0,1,0)},night:{value:0},cl:{value:new THREE.Color()}};
 W.skyM=new THREE.Mesh(new THREE.SphereGeometry(700,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:su,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform sampler2D tN;uniform vec3 zen,hor,sunC,sun,cl;uniform float night,uT;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,45.16)))*43758.55);}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,zen,pow(y,.5));float s=max(dot(v,sun),0.);c+=sunC*(pow(s,6.)*.28+pow(s,60.)*.5+smoothstep(.9994,.9997,s)*14.);
  if(night>0.){vec3 g=floor(v*170.);float st=step(.9965,h(g))*smoothstep(.02,.3,v.y);c+=night*st*(.6+.4*sin(uT*2.+h(g+1.)*40.));vec3 mo=normalize(vec3(-sun.x,max(.45,-sun.y),-sun.z));float m=dot(v,mo);c+=night*(smoothstep(.9988,.9991,m)*vec3(1.6,1.65,1.7)+pow(max(m,0.),40.)*vec3(.06,.08,.13));}
  if(v.y>.015){vec2 q=v.xz/(v.y+.12);float n=texture2D(tN,q*.09+uT*.0007).r*.65+texture2D(tN,q*.29-uT*.001).r*.35;float a=smoothstep(.53,.74,n)*smoothstep(.015,.2,v.y);float l=smoothstep(.75,.5,n);c=mix(c,mix(cl*1.15,cl*1.9,l)+sunC*pow(s,8.)*.5,a*.85);}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));W.skyM.frustumCulled=false;W.skyM.renderOrder=-1;scene.add(W.skyM);
 const sun=W.sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:170});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
 const hemi=W.hemi=new THREE.HemisphereLight(0xffffff,0x554433,1);scene.add(hemi);scene.fog=new THREE.FogExp2(0xffffff,.0042);
 W.lampL=[0,1].map(()=>{const l=new THREE.PointLight(0xffa04a,0,17,1.6);scene.add(l);return l});
 const pm=new THREE.PMREMGenerator(ren),es=new THREE.Scene();let last=9,ert;
 const K=[[-.25,0x050a18,0x101a2c,0x000000,0x182236,0x7f9cd8,.55,0x33466e,.55],[-.04,0x1a2646,0x6a4452,0xff6a30,0x6a4a5c,0xff9a60,.5,0x6a6078,.8],[.1,0x3a5f92,0xf0a868,0xff9a48,0xffc39a,0xffb070,3,0xa08c88,1.1],[.35,0x2f6cb0,0xb9cfdc,0xffe2b0,0xffffff,0xfff0d8,4,0xb4c8dc,1.35],[1.3,0x2562ae,0xa9c8de,0xfff0cc,0xffffff,0xfff6e6,4.2,0xb8cce0,1.4]].map(k=>k.map((v,i)=>[1,2,3,4,5,7].includes(i)?new THREE.Color(v):v));
 W.setTime=(t,px,py,pz)=>{const a=t*6.283,e=Math.sin(a)*.95+.22;let i=0;while(i<K.length-2&&e>K[i+1][0])i++;const A0=K[i],B=K[i+1],f=C((e-A0[0])/(B[0]-A0[0]),0,1);const L=(n,o)=>o.copy(A0[n]).lerp(B[n],f);
  L(1,su.zen.value);L(2,su.hor.value);L(3,su.sunC.value);L(4,su.cl.value);su.sun.value.set(Math.cos(a)*.9,e,.45).normalize();const n=su.night.value=ss(-e,-.02,.18);W.night=n;scene.fog.color.copy(su.hor.value);
  L(5,sun.color);sun.intensity=mix(A0[6],B[6],f);const sd=n>.5?S.set(-Math.cos(a)*.9,.8,-.45).normalize():S.copy(su.sun.value);if(sd.y<.13){sd.y=.13;sd.normalize()}if(n>.02&&n<.98)sun.intensity*=Math.abs(n-.5)*2;
  const sn=64/1536*4;sun.target.position.set(Math.round(px/sn)*sn,Math.round(py/sn)*sn,Math.round(pz/sn)*sn);sun.position.copy(sun.target.position).addScaledVector(sd,85);L(7,hemi.color);hemi.intensity=mix(A0[8],B[8],f);hemi.groundColor.set(0x5a4a38).multiplyScalar(1-n*.75);
  W.glass.emissiveIntensity=n*1.7;W.skyM.position.set(px,0,pz);const o=W.lamps.map(l=>[Math.hypot(l[0]-px,l[2]-pz),l]).sort((a,b)=>a[0]-b[0]);W.lampL.forEach((l,i)=>{l.position.set(...o[i][1]);l.intensity=n*28});
  if(Math.abs(e-last)>.07){last=e;const q=W.skyM.position.clone();W.skyM.position.set(0,0,0);es.add(W.skyM);const o2=su.sunC.value.clone();su.sunC.value.multiplyScalar(.3);const r=pm.fromScene(es,0,1,1000);su.sunC.value.copy(o2);scene.add(W.skyM);W.skyM.position.copy(q);if(ert)ert.dispose();ert=r;scene.environment=r.texture;scene.environmentIntensity=.55}
  {const c=inCave(px,pz);W.caveL.forEach(l=>l.intensity=c?38:0);if(c){sun.intensity=0;hemi.color.set(0x5f8f98);hemi.intensity=.7;scene.fog.color.set(0x0a1c20);scene.environmentIntensity=.12}else scene.environmentIntensity=.55}
  };
 return W}

