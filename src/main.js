class RoadviewSystem {

constructor(){

this.scene = new THREE.Scene()

this.camera =
new THREE.PerspectiveCamera(
105,
window.innerWidth/window.innerHeight,
1,
4000
)

this.camera.position.y = 0

this.renderer =
new THREE.WebGLRenderer({
antialias:true
})

this.renderer.setSize(
window.innerWidth,
window.innerHeight
)

document.body.appendChild(
this.renderer.domElement)

this.controller =
new CameraController(this.camera)

this.panoramaRenderer =
new PanoramaRenderer(this.scene)

this.panoramaRenderer.loadPanorama(
"resources/panoramas/corridor.jpg"
)

new InputController(this.controller)

this.animate()

window.addEventListener(
"resize",
()=>this.resize()
)

}

animate(){

requestAnimationFrame(
()=>this.animate()
)

this.controller.update()

this.renderer.render(
this.scene,
this.camera
)

}

resize(){

this.camera.aspect =
window.innerWidth/window.innerHeight

this.camera.updateProjectionMatrix()

this.renderer.setSize(
window.innerWidth,
window.innerHeight
)

}

}

new RoadviewSystem()