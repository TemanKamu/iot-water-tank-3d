export const LOW='HAMPIR HABIS', HIGH='HAMPIR PENUH', NORMAL='NORMAL';
export const valid=d=>typeof d==='number'&&Number.isFinite(d)&&d>=2&&d<=400;
export function median(samples){const a=samples.filter(valid).sort((a,b)=>a-b);return a.length?a[Math.floor(a.length/2)]:null;}
export function level(distance){const percent=Math.min(100,Math.max(0,(30-distance)/25*100));return {distance,percent,height:percent/100*25};}
export function transition(state,p){if(state===LOW&&p>=25)state=NORMAL;else if(state===HIGH&&p<=75)state=NORMAL;if(state===NORMAL){if(p<=20)state=LOW;else if(p>=80)state=HIGH;}return state;}
export class Monitor{
 constructor(){this.reset();}
 reset(){this.reading=null;this.status=NORMAL;this.sensor='MENUNGGU';this.updated=null;this.history=[];}
 accept(packet,now=Date.now()){
  const d=Array.isArray(packet.samples)&&packet.samples.length===5?median(packet.samples):packet.filtered===true&&valid(packet.distance)?packet.distance:null;
  if(d===null){this.sensor='ERROR';return false;}
  const at=packet.timestamp===undefined?now:Date.parse(packet.timestamp);
  if(!Number.isFinite(at)||at>now+5000||(this.updated!==null&&at<=this.updated)){this.sensor='ERROR';return false;}
  this.reading=level(d);this.status=transition(this.status,this.reading.percent);this.updated=at;this.sensor=now-at>10000?'STALE':'VALID';this.history.push({...this.reading,at});this.history=this.history.slice(-120);return true;
 }
 tick(now=Date.now()){if(this.updated!==null&&now-this.updated>10000&&this.sensor!=='ERROR')this.sensor='STALE';}
}
