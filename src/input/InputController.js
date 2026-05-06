export class InputController {
  constructor(controller, system) {
    this.controller = controller
    this.system = system
    this.dragging = false
    this.prevX = 0
    this.movedDuringDrag = false
    this.mouseDownTarget = null
    this.minimapNearestNode = null
    this.nearestNode = null
    this.directedNode = null


    document.addEventListener("mousedown", e => this.start(e))
    document.addEventListener("mousemove", e => {
      this.move(e)
      this.updateDirectedNode(e)
    })
    document.addEventListener("mouseup", e => this.end(e))
    document.addEventListener("click", e => this.handleClick(e))
  }

  start(e) {
    this.dragging = true
    this.prevX = e.clientX
    this.movedDuringDrag = false
    this.mouseDownTarget = e.target
  }

  move(e) {
    if (!this.dragging) return

    const deltaX = e.clientX - this.prevX
    if (Math.abs(deltaX) > 2) {
      this.movedDuringDrag = true
    }

    this.controller.scrollX += deltaX * 2.5
    this.prevX = e.clientX
  }

  end(e) {
    this.dragging = false
    this.mouseUpTarget = e?.target
  }

  updateDirectedNode(event) {
    if (!this.system?.activeNode || !this.system?.renderer) return
    if (event.target !== this.system.renderer.domElement) {
      this.displayDirectedNode(null, null)
      return
    }

    this.directedNode = this.findNearestConnectedNodeInDirection(
      this.system.activeNode,
      this.calculateDirectionFromScroll(),
      20
    )

    this.displayDirectedNode(event.clientX, event.clientY)
  }

  handleClick(event) {
    if (!this.system?.renderer) return
    if (event.target !== this.system.renderer.domElement) return
    if (this.movedDuringDrag) return
    if (this.mouseDownTarget !== this.system.renderer.domElement) return

    if (this.directedNode) {
      this.system.switchPanorama(this.directedNode.id)
    }
  }

  displayDirectedNode(x, y) {
    let overlay = document.getElementById("node-overlay")
    if (!overlay) {
      overlay = document.createElement("div")
      overlay.id = "node-overlay"
      overlay.style.cssText = `
        position:fixed;
        pointer-events:none;
        padding:6px 10px;
        border-radius:8px;
        background:rgba(0,0,0,0.75);
        color:#fff;
        font-size:12px;
        font-family:Arial,sans-serif;
        z-index:1000;
        white-space:nowrap;
      `
      document.body.appendChild(overlay)
    }

    if (this.directedNode) {
      overlay.textContent = this.directedNode.name
      overlay.style.display = "block"
      overlay.style.left = `${x + 12}px`
      overlay.style.top = `${y + 12}px`
    } else {
      overlay.style.display = "none"
    }
  }

  findNearestConnectedNodeInDirection(currentNode, direction, maxAngle = 45, maxDistance = 1.6) {
    if (!currentNode?.connections?.length) return null

    let nearest = null
    let nearestDelta = Infinity

    currentNode.connections.forEach(node => {
      const distance = this.calculateDistanceBetweenNodes(currentNode, node)
      if (distance > maxDistance) return

      const nodeAngle = this.calculateAngleBetweenNodes(currentNode, node)
      const delta = this.normalizeAngleDifference(nodeAngle, direction)
      if (delta < nearestDelta) {
        nearestDelta = delta
        nearest = node
      }
    })

    return nearestDelta <= maxAngle ? nearest : null
  }

  calculateDistanceBetweenNodes(fromNode, toNode) {
    const dx = toNode.x - fromNode.x
    const dy = toNode.y - fromNode.y
    return Math.hypot(dx, dy)
  }

  calculateAngleBetweenNodes(fromNode, toNode) {
    const dx = toNode.x - fromNode.x
    const dy = toNode.y - fromNode.y
    const angle = Math.atan2(dy, dx) * 180 / Math.PI
    return angle < 0 ? angle + 360 : angle
  }

  normalizeAngleDifference(a, b) {
    const diff = Math.abs(a - b)
    return Math.min(diff, 360 - diff)
  }

  normalizeAngle(angle) {
    let result = angle % 360
    if (result < 0) result += 360
    return result
  }

  calculateDirectionFromScroll() {
    const wrapWidth = Math.max(1, this.controller.wrapWidth)
    let wrapped = this.controller.scrollX % wrapWidth
    if (wrapped < 0) wrapped += wrapWidth

    const direction = (wrapped / wrapWidth) * 360
    return this.normalizeAngle(direction)
  }
}