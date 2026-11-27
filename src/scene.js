import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
export function createScene(host){
 const scene=new T.Scene();scene.fog=new T.Fog(0xeaf1f5,105,190);
 const camera=new T.PerspectiveCamera(38,1,.1,300);const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;host.append(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=35;controls.maxDistance=115;controls.maxPolarAngle=Math.PI/2-.03;
 const reset=()=>{controls.enableDamping=false;controls.update();camera.position.set(53,44,65);controls.target.set(4,13,0);controls.update();controls.enableDamping=true;};reset();
 scene.add(new T.HemisphereLight(0xffffff,0x7d9aae,2.8));const sun=new T.DirectionalLight(0xffffff,3);sun.position.set(-25,60,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45});sun.shadow.bias=-.0005;scene.add(sun);
 const material=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.5,...opts});const steel=material(0xa4b7c4,{metalness:.8,roughness:.28});const dark=material(0x1e3440);const blue=material(0x176b8d);const white=material(0xe4e8e7);
 function mesh(g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;}
 const box=(w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
 function line(points,color=0x6bb6b8,r=.065){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(new T.TubeGeometry(curve,40,r,8,false),material(color));}
 function label(text,x,y,z,size=1.2,color='#526f80') {const c=document.createElement('canvas');c.width=512;c.height=80;const ctx=c.getContext('2d');ctx.font='500 38px Segoe UI';ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(text,256,51);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));s.position.set(x,y,z);s.scale.set(size*6.4,size,1);scene.add(s);return s;}
 const floor=mesh(new T.PlaneGeometry(220,220),material(0xe8eff3),0,-1,0);floor.rotation.x=-Math.PI/2;const grid=new T.GridHelper(160,40,0xc6d6df,0xd9e3ea);grid.position.y=-.97;scene.add(grid);
 box(31,.8,29,material(0xc9d6df),-2,-.5,0);
 // Sensor face y=30; tank base y=0; maximum calibrated water y=25.
 const tankX=-5;
 mesh(new T.CylinderGeometry(10.8,10.8,.65,96),steel,tankX,0,0);
 const glass=material(0xc3e4ef,{transparent:true,opacity:.16,metalness:.1,roughness:.12,side:T.DoubleSide,depthWrite:false});
 const shell=mesh(new T.CylinderGeometry(10.5,10.5,27,96,1,true),glass,tankX,13.5,0);shell.renderOrder=3;shell.castShadow=false;
 for(const y of [.6,26.8]){const rim=mesh(new T.TorusGeometry(10.6,.16,12,96),steel,tankX,y,0);rim.rotation.x=Math.PI/2;}
 const water=mesh(new T.CylinderGeometry(10.25,10.25,1,96),material(0x069ebc,{transparent:true,opacity:.66,roughness:.18,metalness:.16,depthWrite:false}),tankX,0,0);water.renderOrder=1;water.castShadow=false;
 const surface=mesh(new T.CircleGeometry(10.25,96),material(0x35d0e4,{transparent:true,opacity:.77,roughness:.16,metalness:.25,side:T.DoubleSide}),tankX,0,0);surface.rotation.x=-Math.PI/2;surface.renderOrder=2;surface.castShadow=false;
 for(let y=0;y<=25;y+=5){line([[tankX-11,y,0],[tankX-12,y,0]],0x6a889a,.045);label(`${y} cm`,tankX-14.3,y,0,1.05);}
 label('DASAR',tankX,-1.2,12,1);label('MAKS. 25 cm',tankX,25,11,1,'#168796');
 // Fixed support and downward-facing HC-SR04 transducers.
 box(.6,31,.6,steel,tankX-12,15,-4);box(15,.5,.7,steel,tankX-5,31,-4);box(5.8,.28,2.7,blue,tankX,31,0);
 for(const dx of [-1.55,1.55]){mesh(new T.CylinderGeometry(1,1,1.1,32),steel,tankX+dx,30.55,0);mesh(new T.CylinderGeometry(.77,.77,.03,32),dark,tankX+dx,30,0);}
 label('HC-SR04',tankX,34,0,1.4);label('30 cm · FIXED',tankX-11,31,-3,1);
 const measure=line([[tankX+3,30,0],[tankX+3,0,0]],0x18b6a9,.045);const distanceLabel=label('— cm',tankX+6,22,1,1.5,'#158d8c');
 const waves=[];for(let i=0;i<4;i++){const w=mesh(new T.TorusGeometry(1,.035,6,64),new T.MeshBasicMaterial({color:0x1bbbaf,transparent:true,opacity:.5}),tankX,29,0);w.rotation.x=Math.PI/2;w.castShadow=false;waves.push(w);}
 // Breadboard / ESP32 assembly, enlarged for legibility; wiring topology mirrors diagram.json.
 box(13,.7,18,white,21,0,0);box(.25,.1,16,material(0xbac6cb),21,.39,0);
 for(let row=0;row<20;row++)for(let col=0;col<10;col++){box(.14,.06,.14,dark,15.7+col*1.15,.4,-7.6+row*.8);}
 for(const x of [15.2,26.7]){line([[x,.5,-8],[x,.5,8]],x<20?0xe45a5c:0x4f9bce,.035);}
 box(6,.35,12,dark,21,1,0);box(4,.65,5,steel,21,1.5,-1);box(2,.7,1.4,steel,21,1.5,6);box(3,.3,2.4,dark,21,1.4,-5);label('ESP32',21,2,-1,1.15,'#ffffff');label('DEVKIT C V4',22,0,11,1.2);
 for(const x of [17.7,24.3])for(let i=0;i<15;i++)box(.25,.7,.25,steel,x,1,-5.5+i*.8);
 function resistor(x,z,text,bands){const r=mesh(new T.CylinderGeometry(.4,.4,2.8,16),material(0xc9b18a),x,1,z);r.rotation.z=Math.PI/2;for(let i=0;i<bands.length;i++){const b=mesh(new T.CylinderGeometry(.415,.415,.18,16),material(bands[i]),x-1+i*.55,1,z);b.rotation.z=Math.PI/2;}line([[x-2,.5,z],[x-2,1,z],[x+2,1,z],[x+2,.5,z]],0x8b9fa9,.06);label(text,x,2.8,z,1);}
 resistor(15,-5,'R1 2,2 kΩ',[0xdd3636,0xdd3636,0xd63333,0xb49a40]);resistor(15,1,'R2 3,3 kΩ',[0xe47b2e,0xe47b2e,0xd63333,0xb49a40]);
 const pins={vcc:[tankX-2,31,1],trig:[tankX-.7,31,1],echo:[tankX+.7,31,1],gnd:[tankX+2,31,1]};
 line([pins.vcc,[7,33,-7],[28,9,-7],[26.7,.7,-6]],0xdc5b5e);
 line([pins.trig,[8,32,-3],[26,8,-3],[24.3,1.5,1.7]],0x3c8cc9);
 line([pins.echo,[9,32,3],[13,9,3],[13,1,-5]],0xe2ab3e);
 line([[17,1,-5],[18,3,-4],[24.3,1.5,2.5]],0xe2ab3e);
 line([[17,1,-5],[18,2,-2],[13,1,1]],0xe2ab3e);
 line([[17,1,1],[27,2,2],[26.7,.7,5]],0x34434e);
 line([pins.gnd,[10,31,7],[29,6,7],[26.7,.7,5],[24.3,1.5,4]],0x34434e);
 label('26 / TRIG · 27 / ECHO',23,5,-9,1.2);
 let height=0,active=false;
 function update(reading,healthy){active=healthy&&!!reading;if(!reading){water.visible=surface.visible=false;measure.visible=false;return;}height=reading.height;water.visible=height>0;surface.visible=height>0;water.scale.y=Math.max(height,.001);water.position.y=height/2;surface.position.y=height;measure.visible=true;measure.scale.y=(30-height)/30;measure.position.y=height;scene.remove(distanceLabel);distanceLabel.material.map.dispose();distanceLabel.material.dispose();const c=document.createElement('canvas');c.width=512;c.height=80;const ctx=c.getContext('2d');ctx.font='500 38px Segoe UI';ctx.fillStyle='#158d8c';ctx.textAlign='center';ctx.fillText(`${reading.distance.toFixed(1)} cm`,256,51);distanceLabel.material=new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false});distanceLabel.position.y=(30+height)/2;scene.add(distanceLabel);}
 const ro=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();});ro.observe(host);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 renderer.setAnimationLoop(t=>{waves.forEach((w,i)=>{w.visible=active&&!reduced;const phase=((t/2000+i/4)%1);w.position.y=30-phase*(30-height);w.scale.setScalar(.3+phase*3);w.material.opacity=(1-phase)*.55;});controls.update();renderer.render(scene,camera);});
 return {update,reset,inspect:()=>({height,sensorY:30,waterCenter:water.position.y,waterScale:water.scale.y,surfaceY:surface.position.y,camera:camera.position.toArray(),target:controls.target.toArray(),webgl:renderer.info.render.calls>0})};
}
