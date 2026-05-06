export class Minimap {
  constructor(system) {
    this.system = system

    this.canvas = document.createElement("canvas")
    this.canvas.width = 180
    this.canvas.height = 180
    this.canvas.id = "minimap"

    this.canvas.style.cssText = `
      position:fixed;
      bottom:20px;
      left:20px;
      border:2px solid #fff;
      border-radius:8px;
      background:rgba(0,0,0,0.5);
      cursor:pointer;
      z-index:999;
    `

    document.body.appendChild(this.canvas)

    this.setupEvents()
  }

  setupEvents() {
    this.canvas.addEventListener("mousemove", (event) => {
      const rect = this.canvas.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      this.system.input.minimapNearestNode =
        this.findNearestNodeFromMinimap(x, y)
    })

    this.canvas.addEventListener("mouseleave", () => {
      this.system.input.minimapNearestNode = null
    })

    this.canvas.addEventListener("click", (event) => {
      const rect = this.canvas.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      const nearest = this.findNearestNodeFromMinimap(x, y)
      if (nearest) {
        let targetId = nearest.id
        // transition 층 관리 *** 수정
        if (nearest.id === "down_transition") {
          targetId = "4floor_stairs-1"
        } else if (nearest.id === "up_transition") {
          targetId = "5floor_stairs-1"
        }
        this.system.switchPanorama(targetId)
      }
    })
  }

  update() {
    if (!this.system.activeNode) return

    const ctx = this.canvas.getContext("2d")
    const w = this.canvas.width
    const h = this.canvas.height

    const scale = 35
    const centerX = w / 2
    const centerY = h / 2

    ctx.clearRect(0, 0, w, h)

    // 배경
    ctx.fillStyle = "rgba(0,0,0,0.5)"
    ctx.fillRect(0, 0, w, h)

    // 방향 표시 
    const direction = this.system.input.calculateDirectionFromScroll()
    const dirRad = direction * Math.PI / 180

    ctx.fillStyle = "rgba(100,150,255,0.4)"
    ctx.beginPath()
    ctx.moveTo(centerX, centerY)
    ctx.arc(centerX, centerY, 80, dirRad - 0.5, dirRad + 0.5)
    ctx.lineTo(centerX, centerY)
    ctx.fill()

    // 노드 표시
    const visibleNodes = this.getVisibleNodes()

    visibleNodes.forEach(node => {
      const dx = node.x - this.system.activeNode.x
      const dy = node.y - this.system.activeNode.y

      const nx = centerX + dx * scale
      const ny = centerY + dy * scale

      const isActive = node.id === this.system.activeNode.id
      const isHighlighted =
        this.system.input.minimapNearestNode?.id === node.id ||
        this.system.input.nearestNode?.id === node.id
      const isStairTransition = this.nodeHasFloorTransition(node)

      ctx.fillStyle = isActive
        ? "#8b00ff"
        : isStairTransition
        ? "#ffae00"
        : isHighlighted
        ? "#ffffff"
        : "#888888"

      ctx.beginPath()
      ctx.arc(nx, ny, 5, 0, Math.PI * 2)
      ctx.fill()

      if (isStairTransition && !isActive) {
        ctx.strokeStyle = "#fff"
        ctx.lineWidth = 2
        ctx.stroke()
      }

      // 텍스트
      ctx.fillStyle = "#fff"
      ctx.font = "9px Arial"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(node.name, nx, ny + 13)
    })
  }

  getWorldPosition(x, y) {
    const scale = 35
    const centerX = this.canvas.width / 2
    const centerY = this.canvas.height / 2

    return {
      x: (x - centerX) / scale + this.system.activeNode.x,
      y: (y - centerY) / scale + this.system.activeNode.y
    }
  }

  getVisibleNodes() {
    const activeFloor = this.system.activeNode?.floor
    const isActiveStair = this.system.activeNode?.isStair
    
    if (activeFloor == null) {
      return Object.values(this.system.graph.nodes)
    }

    return Object.values(this.system.graph.nodes).filter(node => {
      if (node.floor === activeFloor) return true
      
      // 층 관리 노드2 *** 수정
      if (isActiveStair && node.floor == null) {
        if (activeFloor === 5 && node.id === "down_transition") return true
        if (activeFloor === 4 && node.id === "up_transition") return true
      }
      
      return false
    })
  }

  findNearestNodeFromMinimap(x, y) {
    const worldPos = this.getWorldPosition(x, y)
    const visibleNodes = this.getVisibleNodes()

    let nearest = null
    let minDistance = Infinity

    visibleNodes.forEach(node => {
      const dx = node.x - worldPos.x
      const dy = node.y - worldPos.y
      const dist = Math.hypot(dx, dy)

      if (dist < minDistance) {
        minDistance = dist
        nearest = node
      }
    })

    return nearest
  }

  nodeHasFloorTransition(node) {
    return (
      node?.isStair &&
      node.transitionTargets &&
      ((node.transitionTargets.up?.length || 0) > 0 ||
        (node.transitionTargets.down?.length || 0) > 0)
    )
  }
}