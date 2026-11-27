// Every demo update is a complete five-sample measurement cycle.
export class DemoAdapter{
 constructor(emit){this.emit=emit;this.distance=14.5;this.failed=false;}
 start(){this.send();this.timer=setInterval(()=>this.send(),2000);}
 send(){this.emit({samples:this.failed?[null,null,null,null,null]:Array(5).fill(this.distance)});}
 setDistance(d){this.distance=d;this.send();}
 fail(value){this.failed=value;this.send();}
 stop(){clearInterval(this.timer);}
}
// No sockets or fabricated connection. Integrate a backend by calling push().
export class LiveAdapter{
 constructor(emit){this.emit=emit;}
 start(){}
 push(packet){this.emit(packet);}
 stop(){}
}
