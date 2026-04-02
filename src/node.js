class Node{

constructor(id,panoramaPath){

this.id=id

this.panoramaPath=panoramaPath

this.connections=[]

}

connect(node){

this.connections.push(node)

}

}