class PanoramaRenderer {

constructor(scene){

this.scene = scene
this.mesh = null

}

loadPanorama(path){

if(this.mesh){

this.scene.remove(this.mesh)

}

const loader =
new THREE.TextureLoader()

loader.load(path,(texture)=>{

texture.colorSpace =
THREE.SRGBColorSpace


const geometry =
new THREE.CylinderGeometry(

900,   // 반지름
900,

1100,  // 높이 

320,

1,

true,

-Math.PI * 1,
Math.PI * 2

)

geometry.scale(-1,1,1)

const material =
new THREE.MeshBasicMaterial({

map:texture

})

this.mesh =
new THREE.Mesh(
geometry,
material
)

this.scene.add(this.mesh)

})

}

}