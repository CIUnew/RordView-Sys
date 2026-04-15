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
this.createMinimap()
this.loadNode("corridor")

this.inputController=new InputController(this.controller,this)
this.setupCanvasClick()
this.setupMinimapHover()
this.setupMinimapClick()

this.animate()

window.addEventListener(
"resize",
()=>this.resize()
)

}

createPanoramaNodes(){
const corridor = new Node(
"corridor",
"resources/panoramas/corridor.jpg",
0,0,
"코리도"
)
const classroom = new Node(
"classroom",
"resources/panoramas/classroom.jpg",
1,1,
"교실"
)
const stairs = new Node(
"stairs",
"resources/panoramas/stairs.jpg",
-1,1,
"계단"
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

setupNodeNavigationClick(){
document.addEventListener("click",(event)=>{
if(event.target.id==="node-overlay"){
if(this.inputController.nearestNode){
this.switchPanorama(this.inputController.nearestNode.id)
}
}
},false)
}

setupCanvasClick(){
document.addEventListener("dblclick",(event)=>{
if(event.target===this.renderer.domElement){
const direction=this.inputController.calculateDirectionFromScroll()
const nearestNode=this.inputController.findNearestNodeInDirection(
this.activeNode,
direction
)
if(nearestNode){
this.switchPanorama(nearestNode.id)
}
}
},false)
}

loadNode(nodeId){
const node = this.graph.getNode(nodeId)
if(!node){
console.warn(`Node not found: ${nodeId}`)
return
}

this.activeNode = node
this.panoramaRenderer.loadPanorama(
node.panoramaPath,
({imageWidth, repeatX, wrapWidth})=>{
const startX = imageWidth * 0.5
this.controller.setWrapWidth(wrapWidth)
this.controller.setScroll(startX)
}
)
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

createMinimap(){
const canvas=document.createElement("canvas")
canvas.id="minimap"
canvas.width=180
canvas.height=180
canvas.style.cssText=`
position:fixed;
bottom:20px;
left:20px;
border:2px solid #fff;
border-radius:8px;
background:rgba(0,0,0,0.5);
cursor:pointer;
z-index:999;
`
document.body.appendChild(canvas)
this.minimapCanvas=canvas
}

updateMinimap(){
if(!this.minimapCanvas||!this.activeNode)return

const ctx=this.minimapCanvas.getContext("2d")
const w=this.minimapCanvas.width
const h=this.minimapCanvas.height

ctx.fillStyle="rgba(0,0,0,0.5)"
ctx.fillRect(0,0,w,h)

const scale=35
const centerX=w/2
const centerY=h/2

// 먼저 부채꼴 그리기
const direction=this.inputController.calculateDirectionFromScroll()
const dirRad=direction*Math.PI/180

ctx.fillStyle="rgba(100,150,255,0.4)"
ctx.beginPath()
ctx.moveTo(centerX,centerY)
ctx.arc(centerX,centerY,80,dirRad-0.5,dirRad+0.5)
ctx.lineTo(centerX,centerY)
ctx.fill()

// 그 다음 노드 그리기 (부채꼴 위에)
for(const nodeId in this.graph.nodes){
const node=this.graph.nodes[nodeId]
const dx=node.x-this.activeNode.x
const dy=node.y-this.activeNode.y
const nx=centerX+dx*scale
const ny=centerY+dy*scale

let nodeColor="#888888"
if(node.id===this.activeNode.id){
nodeColor="#8b00ff" // 보라색 - 지금 있는 노드
}else if(this.inputController.minimapNearestNode&&node.id===this.inputController.minimapNearestNode.id){
nodeColor="#ffffff" // 흰색 - 미니맵 위 커서에서 가장 가까운 노드
}else if(this.inputController.nearestNode&&node.id===this.inputController.nearestNode.id){
nodeColor="#ffffff" // 흰색 - 선택된 노드
}

ctx.fillStyle=nodeColor
ctx.beginPath()
ctx.arc(nx,ny,5,0,Math.PI*2)
ctx.fill()

ctx.fillStyle="#fff"
ctx.font="9px Arial"
ctx.textAlign="center"
ctx.textBaseline="middle"
ctx.fillText(node.name,nx,ny+13)
}
}

animate(){

requestAnimationFrame(
()=>this.animate()
)

this.controller.update()
this.updateMinimap()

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

setupMinimapHover(){
if(!this.minimapCanvas)return

this.minimapCanvas.addEventListener("mousemove",(event)=>{
const rect=this.minimapCanvas.getBoundingClientRect()
const x=event.clientX-rect.left
const y=event.clientY-rect.top

const scale=35
const centerX=this.minimapCanvas.width/2
const centerY=this.minimapCanvas.height/2

const clickX=(x-centerX)/scale + this.activeNode.x
const clickY=(y-centerY)/scale + this.activeNode.y

let nearest=null
let minDist=Infinity

for(const nodeId in this.graph.nodes){
const node=this.graph.nodes[nodeId]
const dx=node.x-clickX
const dy=node.y-clickY
const dist=Math.sqrt(dx*dx+dy*dy)

if(dist<minDist){
minDist=dist
nearest=node
}
}

this.inputController.minimapNearestNode=nearest
})

this.minimapCanvas.addEventListener("mouseleave",()=>{
this.inputController.minimapNearestNode=null
})
}

setupMinimapClick(){
if(!this.minimapCanvas)return

this.minimapCanvas.addEventListener("click",(event)=>{
const rect=this.minimapCanvas.getBoundingClientRect()
const x=event.clientX-rect.left
const y=event.clientY-rect.top

const scale=35
const centerX=this.minimapCanvas.width/2
const centerY=this.minimapCanvas.height/2

const clickX=(x-centerX)/scale + this.activeNode.x
const clickY=(y-centerY)/scale + this.activeNode.y

let nearest=null
let minDist=Infinity

for(const nodeId in this.graph.nodes){
const node=this.graph.nodes[nodeId]
const dx=node.x-clickX
const dy=node.y-clickY
const dist=Math.sqrt(dx*dx+dy*dy)

if(dist<minDist){
minDist=dist
nearest=node
}
}

if(nearest){
this.switchPanorama(nearest.id)
}
})
}

}

new RoadviewSystem()