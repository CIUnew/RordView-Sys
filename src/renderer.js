class PanoramaRenderer {

constructor(scene){

this.scene = scene
this.mesh = null
this.camera = null

}

setCamera(camera){
this.camera = camera
}

fitCameraToTile(tileWidth, tileHeight){
if(!this.camera) return

const viewWidth = tileWidth / 4
const viewHeight = tileHeight

this.camera.left = -viewWidth / 2
this.camera.right = viewWidth / 2
this.camera.top = viewHeight / 2
this.camera.bottom = -viewHeight / 2
this.camera.updateProjectionMatrix()
}

loadPanorama(path,onLoad){

if(this.mesh){
this.scene.remove(this.mesh)
}

const loader =
new THREE.TextureLoader()

loader.load(path,(texture)=>{
texture.colorSpace =
THREE.SRGBColorSpace

const imageWidth = texture.image.width
const imageHeight = texture.image.height
const repeatX = 4
const repeatY = 1

texture.wrapS = THREE.RepeatWrapping
texture.wrapT = THREE.RepeatWrapping
texture.repeat.set(repeatX, repeatY)

const geometry =
new THREE.PlaneGeometry(
imageWidth * repeatX,
imageHeight,
1,
1
)

geometry.rotateX(-Math.PI / 2)

const material =
new THREE.MeshBasicMaterial({
map:texture,
side:THREE.DoubleSide
})

this.mesh =
new THREE.Mesh(
geometry,
material
)

this.mesh.position.set(0,0,0)

this.scene.add(this.mesh)

this.fitCameraToTile(imageWidth, imageHeight)
if(typeof onLoad === 'function'){
const wrapWidth = imageWidth * repeatX
onLoad({imageWidth,imageHeight,repeatX,wrapWidth})
}

})

}

}