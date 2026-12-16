import * as THREE from 'three';
// Apply once to each new model, not on every frame. Exclude selection rings and transparent previews.
export function enableModelShadows(root:THREE.Object3D){
 root.traverse(o=>{
  if(!(o instanceof THREE.Mesh))return;
  const materials=Array.isArray(o.material)?o.material:[o.material];
  if(materials.every(m=>m instanceof THREE.MeshStandardMaterial&&!m.transparent)){
   o.castShadow=true;o.receiveShadow=true;
  }
 });
}
export function createLighting(scene:THREE.Scene,shadowSize:number){
 scene.add(new THREE.HemisphereLight(0xffefdb,0x526348,1.15));
 const sun=new THREE.DirectionalLight(0xffe4bc,2.5);
 sun.position.set(-24,38,16);sun.castShadow=true;
 sun.shadow.mapSize.set(shadowSize,shadowSize);
 Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:110});
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.045;sun.shadow.bias=-.00015;sun.shadow.radius=2;
 scene.add(sun,sun.target);
 return sun;
}
