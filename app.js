(()=>{
'use strict';
const el=id=>document.getElementById(id),screen=el('screen'),c=screen.getContext('2d',{alpha:false}),shell=el('shell'),art=el('art'),status=el('status'),controls=el('controls');
const base=document.createElement('canvas'),floor=document.createElement('canvas'),f=floor.getContext('2d');
const STORE='jc.savingDaemon.1',motion=matchMedia('(prefers-reduced-motion: reduce)');
let save={lang:0,best:Array(6).fill(0),logs:0,music:true,fx:true,assist:false,still:motion.matches};
try{
 const s=JSON.parse(localStorage.getItem(STORE));
 if(s){
  if(s.lang===1)save.lang=1;
  for(const k of ['music','fx','assist','still'])if(typeof s[k]==='boolean')save[k]=s[k];
  if(Number.isInteger(s.logs))save.logs=s.logs&63;
  if(Array.isArray(s.best))for(let i=0;i<6&&s.best[i]>0&&Number.isFinite(s.best[i]);i++)save.best[i]=s.best[i];
 }
}catch{}
function write(){try{localStorage.setItem(STORE,JSON.stringify(save))}catch{}}
const T=(en,zh)=>save.lang?zh:en,pick=a=>a[save.lang],num=n=>String(n).padStart(2,'0');
const clock=t=>num(Math.floor(t/60))+':'+num(Math.floor(t%60));
const logs=()=>save.logs.toString(2).replace(/0/g,'').length;
const upto=()=>{const next=save.best.findIndex(n=>!n);return next<0?6:next};
let mode='title',sub='',from='',page=0,id=0,g=null,effects=[],notice='',expires=0,showHint=0;
let story=[],phrase=0,after='',purgeStart=0,lastLost='',record=false;
let w=640,h=360,tall=false,y0=32,view,t=0,previous=0,keys=[],pending='',cursor=null,hover='',focus='',buttons=[],signature='',enterId='',lastAnnounce='',cooldown=0;
const r=(...a)=>rect(c,...a),px=(...a)=>type(c,...a),txt=(...a)=>label(c,...a),ic=(...a)=>icon(c,...a);
const onTitle=()=>!g;
const syncSound=()=>{SOUND.set(save.music,save.fx);SOUND.mode(mode==='play'?(g.active?'danger':'play'):mode==='win'?'win':mode==='clear'?'clear':onTitle()?'menu':'pause')};
function resize(){
 const a=window.innerWidth/window.innerHeight,prior=tall;
 tall=a<.95;
 if(onTitle()){
  w=tall?352:640;h=tall?Math.max(510,Math.min(830,Math.round(w/a))):Math.max(330,Math.min(520,Math.round(w/a)));
 }else{
  w=tall?352:640;h=tall?734:420;y0=tall?43:32;
 }
 const fit=Math.min(innerWidth/w,innerHeight/h);
 const ratio=2;
 if(screen.width!==w*ratio||screen.height!==h*ratio){screen.width=w*ratio;screen.height=h*ratio}
 c.setTransform(ratio,0,0,ratio,0,0);c.imageSmoothingEnabled=false;
 shell.style.width=w*fit+'px';shell.style.height=h*fit+'px';
 if(g&&(prior!==tall||!view)){
   view=worldBase(g.l,tall,base);floor.width=base.width;floor.height=base.height;
   keys=[];pending='';cursor=null;
 }
 signature='';
}
function setMode(m){
 const was=onTitle();mode=m;hover=focus='';keys=[];pending='';cursor=null;signature='';enterId='';
 if(was!==onTitle()||!view||mode==='title')resize();
 syncSound();
}
function home(){g=null;view=null;setMode('title')}
function start(n,brief=true){
 id=n;g=new Sector(id,event,save.assist);view=null;effects=[];showHint=0;expires=0;notice='';lastLost='';record=false;
 if(brief)talk(id?[BRIEFS[id]]:CALL,'play');else setMode('play');
}
function talk(arr,dest){story=arr;phrase=0;after=dest;setMode('story');SOUND.fx('talk')}
function nextTalk(skip=false){
 if(skip||++phrase>=story.length){setMode(after);if(after==='win')SOUND.fx('exit')}
 else {signature='';SOUND.fx('talk')}
}
function say(msg,span=2){notice=msg;expires=g.clock+span}
function event(name,p){
 if(['step','slide','switch','arrive','exit','power','unlock','alert','purge'].includes(name))SOUND.fx(name);
 if(['switch','power','unlock','purge','exit','shunt'].includes(name))effects.push({at:g.clock,pos:p,color:name==='switch'?GOLD:name==='purge'?'#d790ff':MINT});
 if(name==='log'){
   save.logs|=1<<id;write();SOUND.fx("confirm");
   talk([['memory',...g.l.log]],'play');
 }else if(name==='clear'){
   record=!save.best[id]||save.best[id]>g.clock;
   if(record)save.best[id]=g.clock;
   write();SOUND.fx('exit');
   if(id===5){purgeStart=t;setMode('purge');}
   else setMode('clear');
 }else if(name==='fire'||name==='virus'){
   lastLost=name;SOUND.fx('die');setMode('lost');cooldown=t+.35;
 }else if(['near','blocked','dark','online','tripped'].includes(name)){
   SOUND.fx('error');
   say(name==='blocked'&&eq(p,g.l.exit)?'wait':name);
 }else if(name==='unlock'||name==='power'||name==='purge')say(name,1.45);
 else if(name==='switch'||name==='exit')expires=0;
}
function feedback(){
 if(g.active){
   const a=g.active,s=g.l.switches[a.i],name=letter(a.i);
   if(a.state==='chase')return T('Virus on the trunk line!','病毒已進入主線！');
   if(!s.on&&(s.link!=null||s.remote==null))return T('Firewall armed. Hold this route.','已接通防火牆，保持線路。');
   if(!s.on)return g.spur?T('Virus diverted. Flip B again.','已引開病毒，再切換 B。'):T('Virus diverted. Follow Daemon.','已引開病毒，跟上 Daemon。');
   if(s.remote!=null){
     const next=letter(s.remote);
     return g.l.keys[s.i].open?T('Run to '+next+' and flip it now!','快去切換 '+next+'！'):T(name+' blown! Get ready at the door. ',name+' 已過載！到門口準備。');
   }
   return T('Flip '+name+' back to the shield!','把 '+name+' 切回防火牆！');
 }
 if(g.clock<expires)return ({
   tripped:T('Overloaded. Use the next console.','已過載，請使用下一個控制台。'),dark:T('No power. Find the lightning bolt.','電力中斷，請找閃電標誌。'),online:T('The UPS is already online.','UPS 已供電。'),
   blocked:T('Path blocked. Try another tile.','無法通行，請改走其他位置。'),wait:T('Secure the outlet with Daemon first.','先讓 Daemon 安全抵達出口。'),
   near:T('Stand next to a console to use it.','請走到控制台旁再操作。'),
   power:T('Power restored. Consoles online.','電力恢復，控制台已上線。'),unlock:T('Daemon opened the door.','Daemon 已打開門。'),
   purge:T('Virus trapped in the firewall.','防火牆已攔截病毒。')
 })[notice];
 if(g.ready)return id===5?T('Join Daemon at the green core door.','前往綠色核心大門與 Daemon 會合。'):T('Walk to the green exit.','走到綠色出口。');
 if(g.end)return T('Waiting for the firewall to clear…','等待防火牆攔截病毒……');
 const target=g.target();
 if(eq(target,g.l.ups))return T('Restart the UPS at the lightning bolt.','前往閃電標誌處，啟動 UPS。');
 if(g.trip&&g.node>=0)return T('Daemon is on the move.','Daemon 傳輸中。');
 const s=g.l.switches[Math.max(0,g.node)],k=letter(s.i);
 if(s.kind==='key')return g.spur?T('Flip '+k+' again to call Daemon back.','再切換 '+k+'，讓 Daemon 返回。'):T('Route '+k+' to the lock terminal.','切換 '+k+'，接通門禁終端。');
 if(s.kind==='shield')return s.remote!=null?T('Launch at '+k+'. Then run to '+letter(s.remote)+'.','用 '+k+' 放行，再跑向 '+letter(s.remote)+'。'):T('Launch at '+k+'. Stay for the shunt.','用 '+k+' 放行，留在原地準備攔截。');
 if(id===0&&s.i===0)return tall?T('Tap console A to open the door.','點選 A 控制台，讓 Daemon 開門。'):T('Flip A to send Daemon through the wall.','切換 A，讓 Daemon 穿牆。');
 return T('Flip '+k+' to extend the live route.','切換 '+k+'，接通下一段線路。');
}
function activate(k){
 SOUND.start();
 if(k==='lang'){save.lang=1-save.lang;document.documentElement.lang=save.lang?'zh-Hant':'en';write();signature='';SOUND.fx('tick');return}
 if(k==='sound'){
  save.music=save.fx=!(save.music||save.fx);write();syncSound();SOUND.fx('tick');return;
 }
 if(k==='wide'){
  try{const op=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();op?.catch(()=>{})}catch{}return;
 }
 if(k==='use'&&mode==='play'){g.use();return}
 if(k==='finishCore'){talk(save.logs===63?[...ENDING,...AFTER]:ENDING,'win');return}
 if(k==='next'){nextTalk();return}
 if(k==='skip'){nextTalk(true);return}
 if(mode==='lost'&&t<cooldown)return;
 if(k==='play'){SOUND.fx('confirm');start(upto()%6);return}
 if(k.startsWith('s:')){const n=+k.slice(2);if(n<=upto()){SOUND.fx('confirm');start(n)}return}
 SOUND.fx('select');
 switch(k){
  case 'home':home();break;
  case 'archive':talk(SECTORS.flatMap((l,i)=>save.logs&(1<<i)?[['memory',...l.log,i]]:[]),'select');break;
  case 'select':g=null;view=null;setMode('select');break;
  case 'manual':from=mode;page=0;setMode('manual');break;
  case 'more':page=1-page;break;
  case 'back':if(mode==='manual')setMode(from);else if(mode==="hint"){showHint=g.clock+8;setMode(g.result?"lost":"play")}else home();break;
  case 'pause':setMode('pause');break;
  case 'resume':setMode('play');break;
  case 'hint':setMode('hint');break;
  case 'again':start(id,false);break;
  case 'continue':start(id+1);break;
  case 'replay':start(0);break;
  case 'revisit':talk(save.logs===63?[...ENDING,...AFTER]:ENDING,'win');break;
  case 'assist':case 'music':case 'fx':case 'still':
   save[k]=!save[k];write();
   if(k==='assist'){
    g.assist=save.assist;
    for(const a of g.viruses)if(a.state==='incoming')a.speed=a.n/(g.l.switches[a.i].time*(save.assist?2:1));
   }
   syncSound();break;
 }
}
function button(k,text,x,y,width,height,primary=false){
 buttons.push({k,text,x,y,width,height});if(primary)enterId=k;
 return (hover===k||focus===k);
}
function bar(k,text,x,y,width,height,mark,hot=false,primary=hot){
 const lit=button(k,text,x,y,width,height,primary),fill=hot?(lit?'#ffda67':GOLD):lit?'#143649':'#081729ee',col=hot?'#0b1523':lit?AQUA:ICE;
 cut(c,x,y+2,width,height,3,hot?'#9a4b14':'#020a14');
 plate(c,x,y,width,height,hot?'#ffe5a1':lit?AQUA:'#4a667e',fill);
 if(hot&&(width>=145||text.length<=5)){
   r(x+3,y+1,width-6,1,'#ffd96e');
   for(let j=0;j<3;j++)for(let i=0;i<height-10;i++)r(x+width-22+j*5-Math.round(i*.36),y+5+i,3,1,'#d78523');
 }
 if(mark)ic(mark,x+17,y+height/2,hot?NAVY:AQUA);
 const scale=height>=29?1.5:1.25;
 px(text,mark?x+34:x+width/2,y+height/2,scale,col,mark?'left':'center',1.35);
}
function tool(k,text,x,y,dim,mark,wide=dim){
 const lit=button(k,text,x,y,wide,dim);
 plate(c,x+1,y+1,wide-2,dim-2,lit?AQUA:'#3a5369',lit?'#15475d':'#051322dc',3);
 if(mark)ic(mark,x+Math.round(wide/2),y+Math.round(dim/2),lit?AQUA:ICE);
 else txt(save.lang?'EN':'繁中',x+wide/2,y+dim/2,dim*.41,ICE,'center');
}
function toolsRow(x,y,dim,allowFull=true){
 const wide=!!document.fullscreenEnabled&&allowFull;
 if(wide){tool('wide',T('Fullscreen','全螢幕'),x-dim,y,dim,'wide');x-=dim+4}
 tool('sound',save.fx||save.music?T('Mute','靜音'):T('Unmute','開啟聲音'),x-dim,y,dim,save.fx||save.music?'sound':'mute');
 tool('lang',save.lang?'English':'繁體中文',x-dim*2-14,y,dim,null,dim+10);
}
let artCache,artKey='',logoCache;
function titleScene(){
 const key=w+','+h;
 if(key!==artKey&&art.complete&&art.naturalWidth){
  artKey=key;artCache=document.createElement('canvas');artCache.width=w*2;artCache.height=h*2;
  const a=artCache.getContext('2d');a.scale(2,2);
  a.fillStyle='#020919';a.fillRect(0,0,w,h);
  const height=tall?Math.min(456,h*.66):Math.max(h,360),width=height*art.naturalWidth/art.naturalHeight;
  const left=tall?w*.535-width*.705:w*.652-width*.652,top=tall?-4:(h-height)*.39;
  a.drawImage(art,left,top,width,height);
  const grad=tall?a.createLinearGradient(0,height*.54,0,height):a.createLinearGradient(0,0,w*.57,0);
  grad.addColorStop(0,tall?'#02091900':'#0008165e');
  grad.addColorStop(.66,tall?'#010918d0':'#01091862');
  grad.addColorStop(1,tall?'#020919':'#01091800');a.fillStyle=grad;a.fillRect(0,0,w,h);
  const shade=a.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#010714a1');shade.addColorStop(.13,'#01071400');shade.addColorStop(.84,'#01071400');shade.addColorStop(1,'#010714be');a.fillStyle=shade;a.fillRect(0,0,w,h);
 }
 r(0,0,w,h,'#020919');if(artCache)c.drawImage(artCache,0,0,w,h);
 if(!save.still&&artCache){
  const ht=tall?Math.min(456,h*.66):Math.max(h,360),cy=ht*.32+(tall?-4:(h-ht)*.39),cx=tall?w*.535+ht*.13:w*.652+ht*.224;
  c.globalCompositeOperation='lighter';c.globalAlpha=.10+.05*Math.sin(t*2.7);light(c,cx,cy,ht*.36,'#00bfff');c.globalCompositeOperation='source-over';
  for(let i=0;i<43;i++){
   const u=(i*.618%1),p=(i*.719+t*(.052+.015*(i%3)))%1;
   const xx=cx+ht*(u-.5)*.9+4*Math.sin(i+t),yy=cy+ht*(.59-p*.76);
   c.globalAlpha=(.5+.4*Math.sin(i+4*t))*Math.sin(p*Math.PI);
   r(xx,yy,i%3===0?2:1,i%4===0?3:1,i%3===0?'#ffad50':'#b9ffff');
  }
  c.globalAlpha=1;
 }
}
function title(){
 const left=tall?18:36,by=tall?27:25;
 c.save();c.translate(left,by-5);c.scale(1.5,1.5);logo(c,0,0);c.restore();
 px('JOLLY CHUBBY STUDIO',left+29,by,tall?1:1.05,'#d3edff','left',1.95);
 toolsRow(w-(tall?14:24),by-13,tall?29:26,!tall);
 const tight=tall&&h<596;
 const ww=tall?(tight?220:268):268,x=tall?(w-ww)/2:40;
 const top=tall?h-(tight?244:302):Math.round(h*.46-101);
 if(!logoCache){
    logoCache=document.createElement('canvas');logoCache.width=600;logoCache.height=222;
    const ctx=logoCache.getContext('2d');ctx.scale(2,2);titleArt(ctx,16,2,268);
 }
 c.drawImage(logoCache,x-16*ww/268,top-2,300*ww/268,111*ww/268);
 const mx=tall?76:x,my=tall?top+(tight?99:126):top+128,gap=tight?37:38;
 bar('play',upto()&&upto()<6?T('Continue','繼續遊戲'):T('Start game','開始遊戲'),mx,my,200,31,'arrow',true);
 bar('select',T('Sector select','選擇區域'),mx,my+gap,200,31,'list');
 bar('manual',T('How to play','遊戲說明'),mx,my+gap*2,200,31,'book');
 const yy=h-(tall?18:19);
 if(!save.still)c.globalAlpha=.8+.2*Math.cos(t*3);
 r(left+3,yy-2,5,5,'#ff7359');light(c,left+5,yy,8,'#ff3b1d8c');c.globalAlpha=1;
 px('TENSOR DATA CENTER',left+16,yy,1,'#b9d2e2','left',1.6);r(left+142,yy-4,1,8,'#648294');px('02:17 AM',left+153,yy,1,'#b9d2e2');
}
function gameScene(){
 playfield(f,g,base,view,tall,g.clock,save.still,effects,cursor,g.clock<showHint);
 r(0,0,w,h,NAVY);c.drawImage(floor,0,y0);
 const mid=tall?21:16;
 r(0,y0-1,w,1,'#314f66');r(0,h-(tall?51:36),w,1,'#314f66');
 const s=num(id+1);
 if(tall){
  px(T('SECTOR '+s,'第 '+s+' 區'),10,12,1,AQUA);
  txt(pick(g.l.name),10,29,13,ICE,'left',154);
  px(clock(g.clock),190,21,1.35,PALE,'center');
  ic('mem',230,21,g.chip||save.logs&(1<<id)?'#ec9cff':'#4f6b84');
 }else{
  px(T('SECTOR '+s,'第 '+s+' 區'),13,mid,1.25,AQUA);r(99,8,1,16,'#376076');
  px(pick(g.l.name),111,mid,1.5,ICE);
  ic('mem',357,mid,'#eca9ff');txt(logs()+' / 6',369,mid,9,'#e8d9ff');
  px(clock(g.clock),460,mid,1.25,PALE,'center');
 }
 if(mode!=='play')return;
 const dim=tall?34:26;
 const ty=(y0-dim)/2;
 tool('pause',T('Pause','暫停'),w-dim-6,ty,dim,'pause');
 tool('hint',T('Hint','提示'),w-2*dim-9,ty,dim,'hint');
 if(tall)tool('lang',save.lang?'English':'繁體中文',w-3*dim-16,ty,dim,null,dim+4);
 else{
  tool('sound',save.fx||save.music?T('Mute','靜音'):T('Unmute','開啟聲音'),w-3*dim-12,ty,dim,save.fx||save.music?'sound':'mute');
  tool('lang',save.lang?'English':'繁體中文',w-4*dim-26,ty,dim,null,dim+10);
 }
 const a=g.active;
 const alert=a&&a.state==='incoming'&&g.l.switches[a.i].on;
 const col=a?(alert||a.state==='chase'?PINK:MINT):g.ready?MINT:GOLD;
 const text=feedback(),y1=h-(tall?25:18);
 if(a?.state==='incoming'){
  r(0,y0+floor.height-4,w,4,'#082134');r(0,y0+floor.height-4,Math.round(w*(1-a.d/a.n)),4,col);
 }
 if(tall){
   if(a?.state==='incoming')txt(((a.n-a.d)/a.speed).toFixed(1)+'s',w-12,y1,14,col,'right');
   else if(g.near()){
    const msg=T('USE','操作');tool('use',msg,w-48,h-46,41,'arrow');
   }
   r(11,y1-11,3,23,col);
   const lineWidth=w-(g.near()||a?86:38);
   font(c,12);const row2=c.measureText(text).width>lineWidth;
   lines(c,text,24,y1-(row2?8:0),12,lineWidth,ICE,16,600);
 }else{
   ic('arrow',16,y1,col);
   txt(text,29,y1,10.5,ICE,'left',329);
   if(a?.state==='incoming')txt(((a.n-a.d)/a.speed).toFixed(1)+'s',385,y1,12,col,'right');
   if(g.near()){
    bar('use',T('E  Interact','E  操作'),508,h-30,120,23,null,true,false);
   }else{
    txt(T('WASD  Move','WASD  移動'),392,y1,9,PALE);txt(T('E  Interact','E  操作'),462,y1,9,PALE);
    txt(T('Click to walk','點選地板移動'),625,y1,9,AQUA,'right');
   }
 }
}
function panel(titleText,hh,ww=tall?330:390,col=AQUA){
 fade(c,w,h,.70);
 const x=Math.round((w-ww)/2),y=Math.round((h-hh)/2);
 cut(c,x-3,y-3,ww+6,hh+7,7,'#020713d6');
 plate(c,x,y,ww,hh,'#46708a','#07172afa',5);
 r(x+10,y,41,2,col);r(x+55,y,9,2,col);r(x+68,y,4,2,col);
 px(titleText,x+17,y+22,1.85,col);
 r(x+16,y+42,ww-32,1,'#203952');
 tool('lang',save.lang?'English':'繁體中文',x+ww-52,y+7,tall?29:26,null,42);
 return [x+17,y+43,ww-34];
}
function select(){
 const [x,y,ww]=panel(T('Sector select','選擇區域'),tall?444:310,tall?328:420);
 for(const [i,l] of SECTORS.entries()){
   const open=i<=upto(),selected=i===Math.min(5,upto()),done=save.best[i]>0;
   const u=tall?x:x+i%2*197,j=y+12+(tall?i*54:Math.floor(i/2)*65),wid=tall?ww:189,ht=tall?47:57;
   const lit=open&&button('s:'+i,num(i+1)+' '+pick(l.name),u,j,wid,ht,selected);
   plate(c,u,j,wid,ht,lit?ICE:selected?GOLD:open?'#44889c':'#263d50',lit?'#183a4b':'#091c2d');
   px(num(i+1),u+10,j+ht/2,1.85,open?(done?AQUA:GOLD):'#62788e');r(u+43,j+10,1,ht-20,'#33506a');
   txt(pick(l.name),u+53,j+ht/2-7,11,open?ICE:PALE,'left',wid-75);
   txt(done?clock(save.best[i]):open?T('Available','可進入'):T('Locked','尚未解鎖'),u+53,j+ht/2+9,9.5,done?MINT:open?GOLD:PALE);
   ic(open?save.logs&(1<<i)?'mem':done?'tick':'arrow':'lock',u+wid-14,j+ht/2,open?(save.logs&(1<<i)?'#efa3ff':AQUA):PALE);
 }
 bar('back',T('Back','返回'),x,y+(tall?350:213),102,tall?34:27,'back');
 if(logs())bar('archive',T('Memories ','記憶 ')+logs()+'/6',x+ww-167,y+(tall?350:213),167,tall?34:27,'mem');
 else txt(T('Memories  ','記憶  ')+'0 / 6',x+ww,y+(tall?367:226),11,'#efa3ff','right');
}
function manual(){
 const [x,y,ww]=panel(T('How to play','遊戲說明'),tall?440:310,tall?328:484);
 for(let i=0;i<3;i++){
  const a=MANUAL[page*3+i],yy=y+17+i*(tall?111:67),col=[GOLD,AQUA,MINT,GOLD,'#c5a2ff','#edaaff'][page*3+i];
  plate(c,x,yy,28,29,col,NAVY);ic(a[0],x+14,yy+14,col,2);
  txt(a[1+save.lang],x+38,yy+5,12,col);
  lines(c,a[3+save.lang],x+38,yy+23,tall?11.7:10,ww-40,ICE,tall?16:13);
 }
 const by=y+(tall?345:214);
 bar('back',T('Back','返回'),x,by,99,tall?36:29,'back');
 px((page+1)+' / 2',x+ww/2,by+15,1.2,PALE,'center');
 bar('more',page?T('Page 1','第一頁'):T('Next','下一頁'),x+ww-103,by,103,tall?36:29,'arrow',true);
}
function paused(){
 const [x,y,ww]=panel(T('Paused','暫停'),tall?430:330,tall?326:376);
 const hh=tall?39:29;
 bar('resume',T('Resume','繼續遊戲'),x,y+12,ww,hh,'arrow',true);
 const settings=[['assist',T('Assist · 2× virus window','輔助模式 · 攔截時間加倍')],['music',T('Music','音樂')],['fx',T('Sound effects','音效')],['still',T('Reduced motion','減少動態效果')]];
 settings.forEach(([k,text],i)=>{
   const yy=y+(tall?63:49)+i*(tall?45:33),on=save[k],lit=button(k,text+' '+(on?T('on','開'):T('off','關')),x,yy,ww,hh);
   r(x,yy,ww,hh,lit?'#153348':'#0c2135');txt(text,x+13,yy+hh/2,tall?12:11,ICE);
   px(on?T('ON','開'):T('OFF','關'),x+ww-13,yy+hh/2,1.35,on?MINT:PALE,'right');
 });
 const by=y+(tall?258:196);
 bar('again',T('Restart','重新開始'),x,by,Math.floor(ww/2)-4,hh,'redo');
 bar('home',T('Title','主選單'),x+Math.ceil(ww/2)+4,by,Math.floor(ww/2)-4,hh,'back');
 bar('manual',T('How to play','遊戲說明'),x,by+hh+9,ww,hh,'book');
}
function dialogue(){
 const a=story[phrase],who=a[0],col=who==='josh'?GOLD:who==='memory'?'#eca9ff':AQUA;
 const nm={josh:T('Josh','喬許'),director:T('Director','主管'),daemon:'Daemon',memory:T('Memory ','記憶 ')+num((a[3]??id)+1)}[who];
 fade(c,w,h,.4);
 const x=tall?11:39,ww=w-x*2,hh=tall?218:123,y=h-hh-(tall?23:26);
 plate(c,x,y,ww,hh,'#5a8199','#051321f7',5);r(x+5,y,60,2,col);
 const xx=x+(tall?77:115);
 const sz=tall?48:84;
 plate(c,x+11,y+12,sz+4,sz+4,col,NAVY);
 c.save();c.translate(x+13,y+14);c.scale(sz/48,sz/48);PORTRAIT(c,who==='memory'?'daemon':who,0,0);c.restore();
 px(nm,xx,y+24,1.7,col);if(story.length>1)px(num(phrase+1)+' / '+num(story.length),x+ww-58,y+23,1,PALE,'right');
 tool('lang',save.lang?'English':'繁體中文',x+ww-49,y+8,28,null,39);
 lines(c,a[1+save.lang],tall?x+16:xx,y+(tall?84:48),tall?12.3:11.2,tall?ww-32:ww-135,ICE,tall?17:15.5);
 if(story.length>1){
  const lit=button('skip',T('Skip','略過'),x+10,y+hh-37,82,33);
  txt(T('Skip','略過'),x+(tall?16:116),y+hh-19,10,lit?ICE:PALE);
  if(!tall)buttons.at(-1).x=x+109;
 }
 const last=phrase===story.length-1;
 bar('next',last?(after!=='play'?T('Finish','完成'):T('Go','出發')):T('Next','下一句'),x+ww-116,y+hh-(tall?47:36),102,tall?35:27,'arrow',true);
}
function results(){
 const lost=mode==='lost',win=mode==='win',hint=mode==='hint',titleText=hint?T('Route hint','路線提示'):lost?T('Link lost','連線中斷'):win?T('System restored','系統已恢復'):T('Sector clear','區域完成');
 const [x,y,ww]=panel(titleText,tall?331:265,tall?328:396,hint?GOLD:lost?'#ff7587':MINT);
 const line=hint?pick(g.l.tip):lost?lastLost==='fire'?T('Josh stepped into the fire. Take another aisle or tap a safe floor tile.','喬許踏入火場。換條走道，或點選安全的地板。'):T('The virus caught Daemon. Follow the alert to the indicated switch before time runs out. Assist doubles your time.','病毒追上了 Daemon。請在倒數結束前切換警報指定的控制台。輔助模式會給你雙倍時間。'):win?T('The Mainframe is clean. Two night-shift partners brought Tensor back online.','主機已清除病毒。兩位夜班夥伴讓 Tensor 恢復運作。'):T('Daemon secured the trunk line.','Daemon 已接通主幹線。');
 txt((win?T('NIGHT SHIFT','夜班'):num(id+1)+'   '+pick(g.l.name)).toUpperCase(),x,y+20,12,AQUA);
 lines(c,line,x,y+46,tall?12.6:11.2,ww,ICE,tall?18:16);
 if(!lost&&!hint){
  const yy=y+(tall?121:94);
  txt(win?T('Memories','記憶')+'  '+logs()+' / 6':clock(g.clock)+'    '+g.flips+T(' flips',' 次切換'),x,yy,12,GOLD);
  txt(win?T('Mainframe online','主機已上線'):record?T('New best','最佳紀錄'):T('Best ','最佳 ')+clock(save.best[id]),x+ww,yy,10,MINT,'right');
 }else if(lost&&lastLost==='virus'){
  const msg=T('Assist','輔助模式')+'   '+(save.assist?T('ON','開'):T('OFF','關'));
  const yy=y+(tall?142:114),lit=button('assist',msg,x,yy-14,ww,28);
  txt(msg,x+ww/2,yy,11,lit?ICE:GOLD,'center');
 }
 const by=y+(tall?174:141),sz=tall?39:29;
 if(hint){bar('back',g.result?T('Back','返回'):T('Resume','繼續遊戲'),x,by,ww,sz,'arrow',true);return}
 const primary=lost?T('Retry','重試'):win?T('Sector select','選擇區域'):T('Next sector','下一區');
 bar(lost?'again':win?'select':'continue',primary,x,by,ww,sz,'arrow',true);
 bar(win?'revisit':'home',win?T('Ending','結局'):T('Title','主選單'),x,by+sz+8,Math.floor(ww/2)-4,sz,win?'redo':'back');
 bar(win?'home':lost?'hint':'again',win?T('Title','主選單'):lost?T('Hint','提示'):T('Replay','重玩'),x+Math.ceil(ww/2)+4,by+sz+8,Math.floor(ww/2)-4,sz,win?'back':lost?'hint':'redo');
}
function syncButtons(){
 const stamp=mode+save.lang+buttons.map(o=>[o.k,o.text,o.x,o.y,o.width,o.height].join('|')).join(';');
 if(stamp!==signature){
   signature=stamp;
   const last=document.activeElement?.dataset?.key;
   controls.replaceChildren();
   for(const {k,text,x,y,width,height} of buttons){
    const b=document.createElement('button');b.type='button';b.dataset.key=k;
    b.setAttribute('aria-label',text);b.title=text;
    Object.assign(b.style,{left:(100*x/w)+'%',top:(100*y/h)+'%',width:(100*width/w)+'%',height:(100*height/h)+'%'});
    b.onpointerenter=e=>{if(e.pointerType==='mouse'&&hover!==k){hover=k;if(mode==='title')SOUND.fx('select')}};
    b.onpointerleave=()=>{if(hover===k)hover=''};
    b.onfocus=()=>{focus=k};b.onblur=()=>{if(focus===k)focus=''};
    b.onclick=e=>{if(e.detail){b.blur();focus=''}activate(k);paint()};
    controls.appendChild(b);
    if(last===k)b.focus({preventScroll:true});
   }
 }
 const text=mode==='purge'?T('Analyzing the virus','正在分析病毒'):mode==='play'?pick(g.l.name)+' — '+feedback():mode==='title'?'Saving Daemon':mode==='story'?story[phrase][1+save.lang]:mode==='hint'?pick(g.l.tip):mode==='lost'?T('Link lost. Retry sector.','連線中斷，請重試。'):mode==='clear'?T('Sector clear','區域完成'):mode==='win'?T('System restored','系統已恢復'):mode==='manual'?MANUAL.slice(page*3,page*3+3).map(a=>a[3+save.lang]).join(' '):mode==='pause'?T('Paused','暫停'):T('Sector select','選擇區域');
 if(text!==lastAnnounce){lastAnnounce=text;status.textContent=text;screen.setAttribute('aria-label',text)}
}
function paint(){
 buttons=[];enterId='';
 if(onTitle())titleScene();else if(mode!=='purge')gameScene();
 if(mode==='title')title();
 else if(mode==='manual')manual();
 else if(mode==='select')select();
 else if(mode==='pause')paused();
 else if(mode==='story')dialogue();
 else if(mode==='purge'){
  takeover(c,w,h,t-purgeStart,save.still,save.lang);
  bar('finishCore',T('Skip','略過'),w-95,h-40,82,28,null,false,true);
 }else if(mode!=='play')results();
 syncButtons();
}
function frame(ms){
 const dt=previous?Math.min(.12,(ms-previous)/1000):0;previous=ms;t+=dt;
 if(mode==='purge'&&t-purgeStart>(save.still?1:3.68))talk(save.logs===63?[...ENDING,...AFTER]:ENDING,'win');
 if(mode==='play'){
   const dir=pending||keys.at(-1);
   if(!g.next)pending='';
   g.tick(dt,dir?screenDir(dir,tall):null);effects=effects.filter(e=>g.clock-e.at<.7);
   if(mode==='play')SOUND.mode(g.active?'danger':'play');
 }
 paint();requestAnimationFrame(frame);
}
function tile(e){
 const box=screen.getBoundingClientRect();
 const u=(e.clientX-box.left)/box.width*w,v=(e.clientY-box.top)/box.height*h-y0;
 if(v<0||v>=floor.height)return null;
 return trans([Math.floor(u/32),Math.floor(v/32)],tall);
}
screen.addEventListener('pointermove',e=>{if(mode==='play'&&e.pointerType==='mouse')cursor=tile(e)});
screen.addEventListener('pointerleave',()=>cursor=null);
screen.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 e.preventDefault();SOUND.start();document.activeElement?.blur();
 if(mode==='play'){
  const p=tile(e);if(!p)return;
  keys=[];pending='';
  g.tap(p);
 }else if(mode==='story')nextTalk();
 paint();
});
const DIR={ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right'};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
 const code=e.code,dir=DIR[code],accept=code==='Enter'||code==='Space'||code==='NumpadEnter';
 if(!dir&&!accept&&!['KeyE','KeyP','KeyH','Escape','KeyM','KeyL','KeyR'].includes(code))return;
 e.preventDefault();if(e.repeat)return;
 SOUND.start();
 if(code==='KeyL')activate('lang');
 else if(code==='KeyM')activate('sound');
 else if(code==='Escape'||code==='KeyP'){
   if(mode==='play')activate('pause');
   else if(mode==='pause')activate('resume');
   else if(mode==='manual'||mode==='select'||mode==='hint')activate('back');
   else if(mode==='story')nextTalk(true);
   else if(mode==='purge')activate('finishCore');
   else if(mode==='lost'||mode==='clear'||mode==='win')home();
 }else if(dir){
   if(mode==='play'){
    document.activeElement?.blur();keys=keys.filter(x=>x!==dir);keys.push(dir);pending=dir;g.cancel();
   }else{
    const all=[...controls.querySelectorAll('button')].filter(o=>!['lang','sound','wide','skip'].includes(o.dataset.key));
    const i=all.indexOf(document.activeElement),d=(dir==='down'||dir==='right')?1:-1;
    if(all.length)all[(i<0?(d>0?0:all.length-1):(i+d+all.length)%all.length)].focus();
   }
 }else if(accept&&focus&&buttons.some(b=>b.k===focus))activate(focus);
 else if(mode==='play'&&(accept||code==='KeyE'))g.use();
 else if(mode==='play'&&code==='KeyH')activate('hint');
 else if(mode==='lost'&&code==='KeyR')activate('again');
 else if((accept||code==='KeyE')&&enterId)activate(enterId);
 paint();
});
window.addEventListener('keyup',e=>{const d=DIR[e.code];keys=keys.filter(v=>v!==d)});
function suspend(){keys=[];pending='';previous=0;if(mode==='play'){setMode('pause');paint()}}
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('resize',()=>{resize();paint()});
document.documentElement.lang=save.lang?'zh-Hant':'en';resize();syncSound();paint();requestAnimationFrame(frame);
})();
