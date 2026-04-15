class InputController{

constructor(controller,roadviewSystem=null){

this.controller=controller
this.roadviewSystem=roadviewSystem

this.dragging=false

this.prevX=0
this.prevY=0

this.mouseX=0
this.mouseY=0

this.nearestNode=null

document.body.style.cursor="crosshair"

document.addEventListener(
"mousedown",
(e)=>this.start(e)
)

document.addEventListener(
"mousemove",
(e)=>this.move(e)
)

document.addEventListener(
"mouseup",
()=>this.end()
)

}


start(e){

this.dragging=true

this.prevX=e.clientX
this.prevY=e.clientY

document.body.style.cursor="grabbing"

}


move(e){

this.mouseX=e.clientX
this.mouseY=e.clientY

if(this.roadviewSystem){
this.updateNearestNode()
}

if(!this.dragging)return

const deltaX = e.clientX - this.prevX
this.controller.scrollX += deltaX * 2.5

this.prevX = e.clientX
this.prevY = e.clientY

}


end(){

this.dragging=false

document.body.style.cursor="crosshair"

}

updateNearestNode(){
if(!this.roadviewSystem||!this.roadviewSystem.activeNode)return

const currentNode=this.roadviewSystem.activeNode
const direction=this.calculateDirectionFromScroll()

// 막힘 상태 확인
const canMoveToNode=this.findNearestNodeInDirection(currentNode,direction,1)

if(canMoveToNode){
const scanPoint=this.calculateScanPoint(currentNode,direction,1)
this.nearestNode=this.findNearestNode(scanPoint,currentNode)
}else{
this.nearestNode=null // 막힘 상태에서는 네임태그도 표시하지 않음
}

this.displayNearestNode()
}

calculateScanPoint(currentNode,direction,distance){
const dirRad=direction*Math.PI/180
const scanX=currentNode.x+Math.cos(dirRad)*distance
const scanY=currentNode.y+Math.sin(dirRad)*distance
return{x:scanX,y:scanY}
}

findNearestNode(scanPoint,currentNode){
if(!this.roadviewSystem||!this.roadviewSystem.graph)
return null

let nearest=null
let minDistance=Infinity

for(const nodeId in this.roadviewSystem.graph.nodes){
const node=this.roadviewSystem.graph.nodes[nodeId]
if(node.id===currentNode.id)continue

const distance=this.calculateDistance(
scanPoint.x,scanPoint.y,
node.x,node.y
)

if(distance<minDistance){
minDistance=distance
nearest=node
}
}

return nearest
}

calculateDistance(x1,y1,x2,y2){
const dx=x2-x1
const dy=y2-y1
return Math.sqrt(dx*dx+dy*dy)
}

displayNearestNode(){
let overlay=document.getElementById("node-overlay")

if(!overlay){
overlay=document.createElement("div")
overlay.id="node-overlay"
overlay.style.cssText=`
position:fixed;
font-family:Arial,sans-serif;
color:#fff;
font-size:12px;
font-weight:bold;
pointer-events:none;
z-index:1000;
white-space:nowrap;
text-shadow:1px 1px 2px rgba(0,0,0,0.8);
`
document.body.appendChild(overlay)
}

if(this.nearestNode){
const offsetX=12
const offsetY=12

overlay.textContent=this.nearestNode.name
overlay.style.display="block"
overlay.style.left=(this.mouseX+offsetX)+"px"
overlay.style.top=(this.mouseY+offsetY)+"px"
}else{
overlay.style.display="none"
}
}

calculateDirectionFromScroll(){
const direction=(this.controller.scrollX/this.controller.wrapWidth)*360
return direction<0?direction+360:direction
}

findNearestNodeInDirection(currentNode,direction,distance=1){
if(!this.roadviewSystem||!this.roadviewSystem.graph)
return null

const dirRad=direction*Math.PI/180
const scanX=currentNode.x+Math.cos(dirRad)*distance
const scanY=currentNode.y+Math.sin(dirRad)*distance

// 전방 노드 찾기
let frontNode=null
let frontMinDistance=Infinity

for(const nodeId in this.roadviewSystem.graph.nodes){
const node=this.roadviewSystem.graph.nodes[nodeId]
if(node.id===currentNode.id)continue

const dx=node.x-scanX
const dy=node.y-scanY
const dist=Math.sqrt(dx*dx+dy*dy)

if(dist<frontMinDistance){
frontMinDistance=dist
frontNode=node
}
}

// 후방 점 계산
const backDirection=(direction+180)%360
const backDirRad=backDirection*Math.PI/180
const backPointX=currentNode.x+Math.cos(backDirRad)*distance
const backPointY=currentNode.y+Math.sin(backDirRad)*distance

// 현재 선택된 전방 노드가 전방 점보다 후방 점에 더 가까운지 판정
const frontNodeBackDistance=frontNode
? this.calculateDistance(frontNode.x,frontNode.y,backPointX,backPointY)
: Infinity
const frontNodeFrontDistance=frontNode
? this.calculateDistance(frontNode.x,frontNode.y,scanX,scanY)
: Infinity

// 전방 노드가 있고, 전방 점 쪽 거리가 더 가까울 때만 허용
if(frontNode && frontNodeFrontDistance <= frontNodeBackDistance){
return frontNode
}

return null
}

}