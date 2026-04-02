class CameraController {

constructor(camera){

this.camera = camera

this.lon = 0
this.lat = 0

}

update(){

this.lat =
Math.max(-5,
Math.min(5,
this.lat))

this.lon =
Math.max(-179,
Math.min(179,
this.lon))

const phi =
THREE.MathUtils.degToRad(
90 - this.lat
)

const theta =
THREE.MathUtils.degToRad(
this.lon
)

const x =
Math.sin(phi)*Math.cos(theta)

const z =
Math.sin(phi)*Math.sin(theta)

this.camera.lookAt(x,0,z)

}

}