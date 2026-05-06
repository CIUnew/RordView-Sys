export class Node {
  constructor(id, panoramaPath, x = 0, y = 0, name = "", floor = null, isStair = false, transitionTargets = null) {
    this.id = id
    this.panoramaPath = panoramaPath
    this.x = x
    this.y = y
    this.name = name
    this.floor = floor
    this.isStair = isStair
    this.transitionTargets = transitionTargets || { up: [], down: [] }
    this.connections = []
  }

  connect(node) {
    this.connections.push(node)
  }
}