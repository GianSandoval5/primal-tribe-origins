import * as THREE from 'three';
// A visible headband and upright carved feathers on the existing articulated model.
export function createChiefEmblem(){
 const g=new THREE.Group();g.position.set(0,1.58,0);
 const band=new THREE.Mesh(new THREE.TorusGeometry(.198,.024,6,16),new THREE.MeshStandardMaterial({color:0xc5a053,flatShading:true}));band.rotation.x=Math.PI/2;g.add(band);
 const crest=new THREE.Mesh(new THREE.DodecahedronGeometry(.065,0),new THREE.MeshStandardMaterial({color:0x4c897d,flatShading:true}));crest.position.set(0,0,.2);g.add(crest);
 for(const side of [-1,0,1]){const feather=new THREE.Mesh(new THREE.BoxGeometry(.075,.23-Math.abs(side)*.05,.032),new THREE.MeshStandardMaterial({color:side===0?0xc6a45e:0x98734b,flatShading:true}));feather.position.set(side*.09,.13,-.16);feather.rotation.z=-side*.24;g.add(feather);}
 g.visible=false;return g;
}
