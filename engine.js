// One simulation for keys, pointer and touch. Network paths commit on departure.
const DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const add=(p,v)=>[p[0]+v[0],p[1]+v[1]];
const facing=(p,q)=>Math.abs(q[0]-p[0])>Math.abs(q[1]-p[1])?(q[0]>p[0]?'right':'left'):(q[1]>p[1]?'down':'up');
const lengthOf=path=>path.slice(1).reduce((s,p,i)=>s+dist(p,path[i]),0);
function along(path,d){
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],n=dist(a,b);
  if(d<=n&&n>0)return [a[0]+(b[0]-a[0])*d/n,a[1]+(b[1]-a[1])*d/n];
  d-=n;
 }
 return path.at(-1);
}
class Sector {
 constructor(id,emit=()=>{},assist=false){
  this.l=plan(id);this.emit=emit;this.assist=assist;
  const l=this.l;
  this.power=!l.ups;this.j=l.josh;this.dir='down';this.next=null;this.steps=[];this.walk=0;this.auto=null;
  this.d=l.entry[0];this.node=-1;this.spur=false;this.viruses=[];this.end=false;this.depart(l.entry,'next');
  this.actions=l.switches.map(s=>({pos:s.pos,i:s.i}));
  if(l.ups)this.actions.push({pos:l.ups,i:-1});
  this.clock=0;this.flips=0;this.purged=0;this.chip=false;this.result='';this.cool=0;
 }
 get ready(){return this.end&&!this.viruses.length}
 get pos(){return this.next?along([this.j,this.next],this.walk):this.j}
 get active(){return this.viruses.find(v=>v.state==='chase')||this.viruses.find(v=>v.state==='incoming'&&this.l.switches[v.i].on)||this.viruses.find(v=>v.state==='incoming')}
 live(i){return this.power||i<this.l.black}
 burning(p){return this.l.fire?.some(f=>eq(p,f))}
 pass(p){
   const l=this.l;
   if(l.rows[p[1]]?.[p[0]]!=='.'||this.actions.some(a=>eq(p,a.pos)))return false;
   if(l.keys.some(k=>eq(p,k.door)&&!k.open))return false;
   return !eq(p,l.exit)||this.ready;
 }
 // Find a safe walk to a tile, or a free cardinal neighbor of a console.
 route(to,near=false,viaMemory=false){
   const from=this.next||this.j,queue=[[from,[]]],seen=new Set([String(from)]);
   for(const [p,path] of queue){
    if(near?dist(p,to)===1:eq(p,to))return path;
    for(const v of Object.values(DIRS)){
     const n=add(p,v);
     if(!viaMemory&&!this.chip&&eq(n,this.l.chip)&&!eq(n,to))continue;
     if(seen.has(String(n))||!this.pass(n)||((this.burning(n)||eq(n,this.l.exit))&&!eq(n,to)))continue;
     queue.push([n,path.concat([n])]);seen.add(String(n));
    }
   }
   return viaMemory?null:this.route(to,near,true);
 }
 tap(p){
  if(this.result)return;
  const a=this.actions.find(a=>eq(a.pos,p));
  const path=this.route(p,!!a);
  this.cancel();
  if(!path){this.emit('blocked',p);return}
  this.steps=path;this.auto=a||null;
  if(!path.length&&!this.next&&a){this.auto=null;this.use(a)}
 }
 cancel(){this.steps=[];this.auto=null}
 near(){return this.actions.find(a=>dist(a.pos,this.j)===1)}
 use(a=this.near()){
  if(this.result||this.cool>0)return;
  if(!a||dist(a.pos,this.j)!==1){this.emit('near');return}
  this.cancel();this.dir=facing(this.j,a.pos);
  const i=a.i;
  if(i<0){
   if(this.power){this.emit('online');return}
   this.power=true;this.emit('power',a.pos);
  }else{
   if(!this.live(i)){this.emit('dark',a.pos);return}
   const s=this.l.switches[i];
   if(s.tripped){this.emit('tripped',a.pos);return}
   s.on=!s.on;
   for(const old of this.l.switches)if(old.tripped&&old.remote===i)old.on=false;
   if(s.link!=null)this.l.switches[s.link].on=!s.on;
   this.flips++;this.emit('switch',a.pos);
  }
  this.cool=.14;this.advance();
 }
 walkTick(dt,dir){
  if(dir)this.cancel();
  if(!this.next){
   if(dir){
    const n=add(this.j,DIRS[dir]);this.dir=dir;
    if(this.pass(n))this.next=n;
   }else if(this.steps.length){this.next=this.steps.shift();this.dir=facing(this.j,this.next)}
   else if(this.auto){const a=this.auto;this.auto=null;this.use(a)}
  }
  if(this.next){
   this.walk+=5.5*dt;
   if(this.walk>=1){
    this.j=this.next;this.next=null;this.walk=0;this.emit('step',this.j);
    if(this.burning(this.j))this.finish('fire');
    else if(eq(this.j,this.l.chip)&&!this.chip){this.chip=true;this.emit('log',this.j)}
    else if(eq(this.j,this.l.exit)&&this.ready)this.finish('clear');
    else if(!this.steps.length&&this.auto){
      const a=this.auto;this.auto=null;this.use(a);
    }
   }
  }
 }
 depart(path,type){
   this.trip={path,type,d:0,n:lengthOf(path)};
   for(const v of this.viruses)if(v.state==='chase'||v.state==='incoming')v.tail.push(...path.slice(1));
   if(this.node>=0)this.emit('slide',this.d);
 }
 advance(){
   if(this.trip||this.end||this.node<0||!this.live(this.node))return;
   const s=this.l.switches[this.node];
   if(this.spur){
    if(s.on)this.depart(s.spur.slice().reverse(),'back');
   }else if(!s.on){
    if(s.kind==='key'&&!this.l.keys[s.door].open)this.depart(s.spur,'key');
   }else if(s.kind!=='key'||this.l.keys[s.door].open){
    this.depart(s.trunk,'next');
    if(s.kind==='shield'){
     if(s.remote!=null)s.tripped=true;
     const path=s.i?this.l.switches[s.i-1].trunk:this.l.entry;
     const v={path,tail:[],n:lengthOf(path),i:s.i,state:'incoming',d:0,pos:path[0],speed:lengthOf(path)/(s.time*(this.assist?2:1))};
     this.viruses.push(v);this.emit('alert',s.at);
    }
   }
 }
 dataTick(dt){
   const m=this.trip;
   if(!m){this.advance();return}
   m.d+=dt*4.6;this.d=along(m.path,m.d);
   for(const k of this.l.keys)if(!k.open&&dist(k.at,this.d)<.09){
     k.open=true;k.time=this.clock;this.emit('unlock',k.door);
   }
   if(m.d>=m.n){
     this.trip=null;this.d=m.path.at(-1);
     if(m.type==='next')this.node++;else this.spur=m.type==='key';
     if(this.node===this.l.switches.length){this.end=true;this.emit(this.ready?'exit':'arrive',this.d)}
     else {this.emit('arrive',this.d);this.advance()}
   }
 }
 virusTick(dt){
   for(const v of this.viruses){
    if(v.state==='chase'){
     // Follow the very same rail and catch Daemon at a relay or the outlet.
     if(v.tail.length){v.path.push(...v.tail.splice(0));v.n=lengthOf(v.path)}
     v.d+=dt*(this.assist?5.3:6.5);v.pos=along(v.path,v.d);
     if(dist(v.pos,this.d)<.36){this.finish('virus');return}
    }else{
     v.d+=dt*v.speed;v.pos=along(v.path,v.d);
     if(v.d>=v.n){
      if(v.state==='sink'){
       v.state='gone';this.purged++;this.emit('purge',v.pos);
      }else{
       const s=this.l.switches[v.i];
       v.path=s.on?s.trunk.slice():s.spur;v.state=s.on?'chase':'sink';v.speed=4;v.d=0;v.n=lengthOf(v.path);
       if(s.on)this.emit('miss',v.pos);else this.emit('shunt',v.pos);
      }
     }
    }
   }
   const had=this.viruses.length>0;
   this.viruses=this.viruses.filter(v=>v.state!=='gone');
   if(had&&this.ready)this.emit('exit',this.d);
 }
 finish(result){if(!this.result){this.result=result;this.emit(result,this.j)}}
 tick(dt,dir){
   if(this.result)return;
   this.clock+=dt;this.cool=Math.max(0,this.cool-dt);
   this.walkTick(dt,dir);
   const n=Math.ceil(dt*60);
   for(let j=0;j<n&&!this.result;j++){this.dataTick(dt/n);this.virusTick(dt/n)}
 }
 target(){
   if(this.active){const s=this.l.switches[this.active.i];return s.on&&this.active.state==='incoming'?this.l.switches[s.remote??s.i].pos:null}
   if(this.ready)return this.l.exit;
   if(!this.power&&(this.l.black===0||this.node>=this.l.black||this.node===this.l.black-1&&this.trip))return this.l.ups;
   if(this.end)return null;
   if(this.trip&&this.trip.type==='next'&&this.node>=0)return null;
   return this.l.switches[Math.max(0,this.node)]?.pos;
 }
}
