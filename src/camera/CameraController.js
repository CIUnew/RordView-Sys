export class CameraController {
  constructor(camera) {
    this.camera = camera
    this.scrollX = 0
    this.wrapWidth = 30000

    camera.position.set(0, 1400, 0)
    camera.up.set(0, 0, -1)
    camera.lookAt(0, 0, 0)
  }

  setScroll(value) {
    this.scrollX = value
  }

  setWrapWidth(width) {
    this.wrapWidth = width
  }

  update() {
    let wrapped = this.scrollX % this.wrapWidth

    if (wrapped < 0) wrapped += this.wrapWidth
    if (wrapped > this.wrapWidth / 2) wrapped -= this.wrapWidth

    this.camera.position.x = wrapped
    this.camera.lookAt(wrapped, 0, 0)
  }
}