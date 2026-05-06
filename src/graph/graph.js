export class Graph {
  constructor() {
    this.nodes = {}
  }

  addNode(node) {
    this.nodes[node.id] = node
  }

  connect(id1, id2) {
    const node1 = this.nodes[id1]
    const node2 = this.nodes[id2]

    if (!node1 || !node2) {
      console.warn(`Graph.connect: missing node '${id1}' or '${id2}'`)
      return
    }

    node1.connect(node2)
    node2.connect(node1)
  }

  getNode(id) {
    return this.nodes[id]
  }
}