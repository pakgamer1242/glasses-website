// Loads models/glasses.glb into the hero. If the file is missing, the animated SVG glasses stay.
import * as THREE from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js";
export function init(box,getTint,url="models/glasses.glb"){
 new GLTFLoader().load(url,g=>{
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.ACESFilmicToneMapping;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,100);cam.position.set(0,.2,6);
  sc.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
  const m=g.scene,b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),s=3.4/Math.max(...b.getSize(new THREE.Vector3()).toArray());
  m.position.sub(c);const pv=new THREE.Group();pv.add(m);pv.scale.setScalar(s);sc.add(pv);
  const lens=[];m.traverse(o=>{if(o.isMesh&&/lens|glass/i.test((o.material.name||"")+o.name)){o.material=o.material.clone();lens.push(o.material)}});
  window.setLens=hex=>lens.forEach(l=>l.color.set(hex));
  box.querySelector("#fb").style.display="none";box.appendChild(r.domElement);
  let mx=0,my=0,t=0;addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
  const rs=()=>{r.setSize(box.clientWidth,box.clientHeight);cam.aspect=box.clientWidth/box.clientHeight;cam.updateProjectionMatrix()};rs();addEventListener("resize",rs);
  r.setAnimationLoop(()=>{t+=.01;pv.rotation.y+=((mx*1.2+Math.sin(t)*.35)-pv.rotation.y)*.05;pv.rotation.x+=(my*.5-pv.rotation.x)*.05;r.render(sc,cam)});
  window.setLens(getTint());
 },undefined,()=>{});
}
