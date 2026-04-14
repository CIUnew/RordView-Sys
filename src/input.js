class InputController{

constructor(controller){

this.controller=controller

this.dragging=false

this.prevX=0
this.prevY=0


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

}


move(e){

if(!this.dragging)return

const deltaX = e.clientX - this.prevX
this.controller.scrollX += deltaX * 2.5

this.prevX = e.clientX
this.prevY = e.clientY

}


end(){

this.dragging=false

}

}