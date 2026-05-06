import { Graph } from "../graph/Graph.js"
import { buildGraphFromLocations, DEFAULT_START_LOCATION_ID } from "../data/locations.js"
import { CameraController } from "../camera/CameraController.js"
import { PanoramaRenderer } from "../renderer/PanoramaRenderer.js"
import { InputController } from "../input/InputController.js"
import { NavigationUI } from "../ui/NavigationUI.js"
import { Minimap } from "../ui/Minimap.js"

export class RoadviewSystem {
  constructor() {
    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-800, 800, 600, -600, 1, 5000)

    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    document.body.appendChild(this.renderer.domElement)

    this.graph = new Graph()
    buildGraphFromLocations(this.graph)

    this.controller = new CameraController(this.camera)
    this.panoramaRenderer = new PanoramaRenderer(this.scene, this.camera)
    this.input = new InputController(this.controller, this)

    this.navigation = new NavigationUI(this)
    this.minimap = new Minimap(this)

    this.loadNode(DEFAULT_START_LOCATION_ID)
    this.animate()
  }

  loadNode(id, preservedDirection = null) {
    const node = this.graph.getNode(id)
    if (!node) return

    this.activeNode = node

    this.panoramaRenderer.loadPanorama(node.panoramaPath, ({ wrapWidth, planeWidth }) => {
      this.controller.setWrapWidth(wrapWidth)

      if (preservedDirection !== null) {
        const scroll = (preservedDirection / 360) * wrapWidth
        this.controller.setScroll(scroll)
      } else {
        this.controller.setScroll(planeWidth / 2)
      }
    })

    this.navigation.update()
  }

  switchPanorama(id) {
    const currentDirection = this.input.calculateDirectionFromScroll()

    let targetId = id
    if (id === "down_transition") {
      targetId = "4floor_stairs-1"
    } else if (id === "up_transition") {
      targetId = "5floor_stairs-1"
    }

    // 방향 넘겨주기
    this.loadNode(targetId, currentDirection)
  }

  animate() {
    requestAnimationFrame(() => this.animate())
    this.controller.update()
    this.minimap.update()
    this.renderer.render(this.scene, this.camera)
  }
}