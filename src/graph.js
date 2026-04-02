class Graph{

constructor(){

this.nodes={}

}

addNode(node){

this.nodes[node.id]=node

}

connect(id1,id2){

this.nodes[id1].connect(
this.nodes[id2]
)

this.nodes[id2].connect(
this.nodes[id1]
)

}

getNode(id){

return this.nodes[id]

}

}