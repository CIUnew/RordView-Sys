class Node{

constructor(id,panoramaPath,x=0,y=0,name=""){

this.id=id

this.panoramaPath=panoramaPath

this.x=x
this.y=y

this.name=name

this.connections=[]

}

connect(node){

this.connections.push(node)

}

}