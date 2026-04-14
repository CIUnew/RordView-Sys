class CameraController {

constructor(camera){

this.camera = camera

this.scrollX = 0

this.camera.position.set(0,1400,0)
this.camera.up.set(0,0,-1)
this.camera.lookAt(0,0,0)

}

update(){

const wrapWidth = 30000
let wrapped = this.scrollX % wrapWidth
if(wrapped < 0) wrapped += wrapWidth
if(wrapped > wrapWidth / 2) wrapped -= wrapWidth

this.camera.position.x = wrapped
this.camera.lookAt(wrapped,0,0)

}

}