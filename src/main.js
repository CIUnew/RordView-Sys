class RoadviewSystem {

constructor(){

this.scene = new THREE.Scene()

const viewWidth = 1600
const viewHeight = 1200
this.camera =
new THREE.OrthographicCamera(
-viewWidth / 2,
viewWidth / 2,
viewHeight / 2,
-viewHeight / 2,
1,
5000
)

this.camera.position.set(0,1400,0)
this.camera.lookAt(0,0,0)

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

this.graph = new Graph()
this.createPanoramaNodes()

this.controller =
new CameraController(this.camera)

this.panoramaRenderer =
new PanoramaRenderer(this.scene)
this.panoramaRenderer.setCamera(this.camera)

this.createNavigationPanel()
this.loadNode("corridor")

new InputController(this.controller)

this.animate()

window.addEventListener(
"resize",
()=>this.resize()
)

}

createPanoramaNodes(){
const corridor = new Node(
"corridor",
"resources/panoramas/corridor.jpg"
)
const classroom = new Node(
"classroom",
"resources/panoramas/classroom.jpg"
)
const stairs = new Node(
"stairs",
"resources/panoramas/stairs.jpg"
)

this.graph.addNode(corridor)
this.graph.addNode(classroom)
this.graph.addNode(stairs)

this.graph.connect("corridor","classroom")
this.graph.connect("corridor","stairs")
}

createNavigationPanel(){
const panel = document.getElementById("ui-panel")
panel.innerHTML = `
<button data-node="corridor">Corridor</button>
<button data-node="classroom">Classroom</button>
<button data-node="stairs">Stairs</button>
`
panel.addEventListener("click",(event)=>{
const nodeId = event.target.dataset.node
if(nodeId){
this.switchPanorama(nodeId)
}
})
}

loadNode(nodeId){
const node = this.graph.getNode(nodeId)
if(!node){
console.warn(`Node not found: ${nodeId}`)
return
}

this.activeNode = node
this.panoramaRenderer.loadPanorama(node.panoramaPath)
this.updateNavigationButtons()
}

switchPanorama(nodeId){
if(this.activeNode?.id === nodeId) return
this.loadNode(nodeId)
}

updateNavigationButtons(){
const buttons = document.querySelectorAll("#ui-panel button")
buttons.forEach((button)=>{
button.classList.toggle(
"active",
button.dataset.node === this.activeNode.id
)
})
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

this.renderer.setSize(
window.innerWidth,
window.innerHeight
)

this.camera.updateProjectionMatrix()

}

}

new RoadviewSystem()