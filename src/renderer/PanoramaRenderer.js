export class PanoramaRenderer {
  constructor(scene, camera) {
    this.scene = scene
    this.camera = camera
    this.mesh = null
  }

  loadPanorama(path, onLoad) {
    if (this.mesh) this.scene.remove(this.mesh)

    const loader = new THREE.TextureLoader()

    loader.load(path, texture => {
      texture.colorSpace = THREE.SRGBColorSpace

      const imageWidth = texture.image.width
      const imageHeight = texture.image.height
      const repeatX = 4

      texture.wrapS = THREE.RepeatWrapping
      texture.wrapT = THREE.RepeatWrapping
      texture.repeat.set(repeatX, 1)

      const geometry = new THREE.PlaneGeometry(
        imageWidth * repeatX,
        imageHeight
      )

      geometry.rotateX(-Math.PI / 2)

      const material = new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.DoubleSide
      })

      this.mesh = new THREE.Mesh(geometry, material)
      this.scene.add(this.mesh)

      if (onLoad) {
        onLoad({
          imageWidth,
          wrapWidth: imageWidth,
          planeWidth: imageWidth * repeatX
        })
      }
    })
  }
}