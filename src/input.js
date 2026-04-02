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


this.controller.lon+=
(e.clientX-this.prevX)*0.07


this.controller.lat-=
(e.clientY-this.prevY)*0.05


this.prevX=e.clientX
this.prevY=e.clientY

}


end(){

this.dragging=false

}

}