const NAVY='#06111f',AQUA='#40f6f7',ICE='#ebfaff',GOLD='#ffbc3f',MINT='#62ffba',PINK='#ff4468',PALE='#a4bed3';
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function light(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function cut(c,x,y,w,h,d,col){
 rect(c,x+d,y,w-2*d,h,col);rect(c,x,y+d,w,h-2*d,col);
}
function icon(c,id,x,y,col,n=1){
 const glyph=GLYPHS[id];if(!glyph)return;
 const w=glyph[0].length;
 for(let j=0;j<glyph.length;j++)for(let i=0;i<w;i++)if(glyph[j][i]==='#')
 rect(c,x+Math.round((i-w/2)*n),y+Math.round((j-glyph.length/2)*n),n,n,col);
}
const GLYPHS={
 A:['.###.','#...#','#...#','#####','#...#','#...#','#...#'],
 B:['####.','#...#','#...#','####.','#...#','#...#','####.'],
 C:['.####','#....','#....','#....','#....','#....','.####'],
 spark:['....###','...###.','..###..','.###...','#######','...###.','..###..','.###...','.##....','.#.....'],
 lock:['..####..','.#....#.','.#....#.','.#....#.','########','###..###','###..###','########','########'],
 open:['....###.','...#...#','...#....','...#....','#######.','###.###.','###.###.','#######.','#######.'],
 shield:['....#....','..#####..','#########','#.......#','#...#...#','#..###..#','.##.#.##.','..##.##..','...###...','....#....'],
 mem:['.#.#.#.','#######','##...##','##.#.##','##...##','#######','.#.#.#.'],
 arrow:['#....','##...','###..','####.','#####','####.','###..','##...','#....'],
 cross:['##...##','###.###','.#####.','..###..','.#####.','###.###','##...##'],
 tick:['......##','.....###','#...###.','##.###..','.####...','..##....'],
 pause:['###..###','###..###','###..###','###..###','###..###','###..###','###..###','###..###','###..###'],
 sound:['....#......','...##...#..','..###.#..#.','#####..#..#','#####..#..#','#####..#..#','..###.#..#.','...##...#..','....#......'],
 mute:['....#.......','...##.......','..###..#...#','#####...#.#.','#####....#..','#####...#.#.','..###..#...#','...##.......','....#.......'],
 list:['####..####','####..####','####..####','####..####','..........','..........','####..####','####..####','####..####','####..####'],
 book:['####..####','#...##...#','#.#.##.#.#','#...##...#','#.#.##.#.#','#...##...#','#...##...#','####..####','....##....'],
 hint:['..#####..','.##...##.','##.....##','......##.','.....##..','....##...','....##...','.........','....##...','....##...'],
 redo:['..######..','.##....##.','##......##','##......##','........##','.##.....##','.##....##.','.##...##..','.######...'],
 wide:['####..####','#........#','#........#','..........','..........','#........#','#........#','####..####'],
 back:['....##....','...##.....','..##......','.#########','##########','.#########','..##......','...##.....','....##....']
};
function arrow(c,x,y,dir,col,k=1){
 const [dx,dy]=DIRS[dir];
 for(let i=-3;i<=3;i++){const n=1-Math.abs(i);rect(c,x+(dx*n+dy*i)*k,y+(dy*n+dx*i)*k,k*2,k*2,col)}
}
const trans=(p,v)=>v?[p[1],p[0]]:p;
const screenDir=(d,v)=>v?({up:'left',left:'up',right:'down',down:'right'})[d]:d;
function worldBase(l,v,canvas){
 const rows=v?[...l.rows[0]].map((_,x)=>l.rows.map(r=>r[x]).join('')):l.rows;
 canvas.width=rows[0].length*32;canvas.height=rows.length*32;
 const view={index:l.index,rows};
 ENV.draw(canvas.getContext('2d'),view);
 return view;
}
function playfield(c,z,base,view,v,time,reduced,effects=[],hover=null,hint=false){
 const l=z.l,t=reduced?.36:time;
 const xy=p=>trans(p,v).map(x=>Math.round(16+32*x)),r=(...a)=>rect(c,...a),b=(...a)=>cut(c,...a),lit=(...a)=>light(c,...a);
 c.save();c.imageSmoothingEnabled=false;c.drawImage(base,0,0);ENV.lights(c,view,t);
 if(!z.power){
  const [x,y]=xy(z.pos);
  const shade=c.createRadialGradient(x,y,20,x,y,142);
  shade.addColorStop(0,'#01091915');shade.addColorStop(1,'#000516b8');c.fillStyle=shade;c.fillRect(0,0,base.width,base.height);
 }
 function cable(path,on,col=AQUA){
  const pts=path.map(xy);
  function stroke(w,color,dash=[]){
   c.beginPath();c.lineJoin='round';c.lineWidth=w;c.strokeStyle=color;c.setLineDash(dash);
   pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
  }
  c.save();
  stroke(9,'#020913');stroke(7,'#47617a');stroke(5,'#061422');
  if(on){
   c.shadowColor=col;c.shadowBlur=8;stroke(4,col);c.shadowBlur=0;stroke(2,col===PINK?'#ffe6ee':'#c2ffff');
  }else stroke(2,'#879cba',[5,5]);
  c.restore();
  const len=lengthOf(path);
  if(on)for(let i=.10+(t*1.4)%1.6;i<len-.14;i+=1.6){
    const [x,y]=xy(along(path,i));const dir=facing(trans(along(path,i-.02),v),trans(along(path,i+.02),v));
    arrow(c,x-1,y-1,dir,NAVY);arrow(c,x,y,dir,ICE);
  }
 }
 cable(l.entry,true);
 l.switches.forEach(s=>{
   const powered=z.live(s.i),branch=z.viruses.find(a=>a.i===s.i&&a.state==='sink');
   cable(s.spur,!s.on&&powered,branch?PINK:s.kind==='shield'?'#b498ff':s.kind==='burn'?'#ff8752':AQUA);
   cable(s.trunk,s.on&&powered);
 });
 const [ox,oy]=xy(l.entry[0]);
 b(ox-8,oy-8,16,16,2,NAVY);b(ox-6,oy-6,12,12,2,'#397795');b(ox-4,oy-4,8,8,2,NAVY);r(ox-2,oy-2,4,4,AQUA);
 function station(at,glyph,col,large=false){
   const [x,y]=xy(at),a=large?11:8;
   lit(x,y,23,col+'4a');
   b(x-a-1,y-a-1,a*2+2,a*2+2,3,NAVY);b(x-a,y-a,a*2,a*2,3,col);b(x-a+2,y-a+2,a*2-4,a*2-4,2,'#0e2031');
   icon(c,glyph,x,y,col);
 }
 for(const s of l.switches){
   const at=s.spur.at(-1);
   if(s.kind==='shield')station(at,'shield','#c5a2ff',true);
   else if(s.kind!=='key'&&s.kind!=='burn')station(at,'cross','#ff7864');
   const [x,y]=xy(s.at),col=z.live(s.i)?GOLD:PALE;
   b(x-7,y-7,14,14,2,NAVY);b(x-6,y-6,12,12,2,col);icon(c,letter(s.i),x,y,NAVY);
 }
 for(const k of l.keys){
   station(k.at,k.open?'open':'lock',k.open?MINT:'#87cfff',true);
   const [x,y]=xy(k.door);c.save();c.translate(x,y);if(v)c.rotate(Math.PI/2);
   const w=k.open?(reduced?0:Math.max(0,Math.round(15-(z.clock-k.time)*62))):15;
   for(const h of [-1,1]){
     c.save();c.scale(1,h);
     r(-12,0,24,16,'#050f1b58');r(-9,0,18,16,'#07101f44');
     r(-13,0,2,16,'#728399');r(11,0,2,16,'#728399');
     if(w>0){
      r(-11,16-w,22,w,'#07131e');r(-9,17-w,18,w,'#395065');
      for(let i=20-w;i<16;i+=4)r(-9,i,18,2,'#192938');
      r(-10,16-w,20,2,'#7793a6');
     }
     r(-15,10,30,5,'#0c1b2b');r(-12,11,24,2,k.open?MINT:PINK);
     c.restore();
   }
   c.restore();
   if(!k.open){b(x-8,y-8,16,16,2,NAVY);icon(c,'lock',x,y,'#ff7380');lit(x,y,28,'#ff3d4b3b')}
   else{lit(x,y,21,'#4ffffa39');arrow(c,x,y,v?'down':'right',MINT)}
 }
 const [ex,ey]=xy(l.exit),[tx,ty]=xy(l.socket),ec=z.ready?MINT:'#7b9bb9';
 if(l.index===5){
   b(tx-15,ty-15,30,30,5,'#0c091c');b(tx-13,ty-13,26,26,4,z.ready?MINT:PINK);b(tx-11,ty-11,22,22,3,NAVY);
   lit(tx,ty,45,z.ready?'#24fbcd64':'#ff095451');
   if(!z.end)icon(c,'mem',tx,ty,PINK,2);
 }else {station(l.socket,'',ec,true);arrow(c,tx-1,ty-1,v?'down':'right',ec)}
 b(ex-14,ey-15,28,31,3,'#030a12');b(ex-13,ey-14,26,28,3,ec);b(ex-11,ey-12,22,24,2,'#122638');
 if(z.ready){lit(ex,ey,29,'#39ffc255');for(let a of [-4,3])arrow(c,ex+(v?0:a),ey+(v?a:0),v?'down':'right',MINT,2)}
 else {for(let a=-9;a<=10;a+=4)r(ex-10,ey+a,20,2,'#243d55');b(ex-7,ey-7,14,14,2,NAVY);icon(c,'lock',ex,ey,ec)}
 function consoleAt(a){
  const [x,y]=xy(a.pos),s=l.switches[a.i],powered=a.i<0||z.live(a.i),on=s?s.on:z.power;
  const col=s?.tripped?'#d35960':!powered?'#7798b5':!s&&on?MINT:GOLD;
  if(powered)lit(x,y,31,col+'37');
  b(x-14,y-12,28,28,4,'#010610ab');b(x-12,y-14,24,28,3,'#050b15');b(x-11,y-13,22,25,3,'#546981');
  r(x-10,y,20,11,'#1c3044');r(x-8,y+8,16,3,'#020f1a');r(x-7,y+9,6,1,col);
  b(x-10,y-12,20,19,2,col);b(x-8,y-10,16,14,1,'#122034');
  r(x-8,y-12,16,1,powered?'#ffeda0':'#aac2cc');
  if(s){
    icon(c,letter(s.i),x,y-3,powered?'#ffdb71':'#acc8dd');
    r(x-8,y+5,7,2,!on&&powered?AQUA:'#3c5365');r(x+1,y+5,7,2,on&&powered?AQUA:'#3c5365');
    if(s.tripped){icon(c,'cross',x+8,y-10,PINK)}
    if(!s.tripped&&s.link!=null){r(x+6,y-13,6,6,NAVY);r(x+7,y-12,4,4,'#d0a7ff')}
  }else icon(c,'spark',x,y-3,col);
 }
 for(const a of z.actions)consoleAt(a);
 if(!z.chip){
   const [x,h]=xy(l.chip),y=h+Math.round(1.8*Math.sin(3*t));
   lit(x,y,19,'#ec96ff4a');b(x-7,y-7,14,14,2,'#241430');icon(c,'mem',x,y,'#eca9ff',2);r(x-1,y-1,2,2,ICE);
 }
 for(const p of l.fire||[]){
   const [x,y]=xy(p),f=Math.floor(10*t)+x*7;
   lit(x,y,49,'#ff4d1275');b(x-15,y-10,30,23,5,'#421c1c');r(x-11,y+10,22,2,'#ff3d15');
   for(let j=0;j<12;j++){
    let h=Math.round(10+11*Math.abs(Math.sin(f*.33+j*7.2))+7*Math.sin(j*.3)),u=x-12+2*j;
    r(u,y+10-h,3,h,'#ef4017');r(u,y+11-h*.77,3,Math.ceil(h*.75),'#ff8520');r(u,y+9-h*.46,3,Math.ceil(h*.48),'#ffdf3d');r(u,y+8-h*.22,3,Math.ceil(h*.22),'#fff7ae');
    if(j%3===0)r(u+Math.sin(j+f)*3,y-12-(j*7+f*2)%18,2,2,GOLD);
   }
   lit(x,y,23,'#ff75005d');
 }
 if(z.steps.length)for(const p of z.steps){const [x,y]=xy(p);r(x-2,y-2,4,4,NAVY);r(x-1,y-1,2,2,'#ffdd8b')}
 if(hover&&z.pass(hover)&&!z.burning(hover)){const [x,y]=xy(hover);r(x-14,y-14,28,28,'#c2faff1c')}
 const target=z.target();
 for(const a of [...z.actions,{pos:l.exit}]){
   const [x,y]=xy(a.pos);
   if(eq(a.pos,hover)||eq(a.pos,z.near()?.pos)||(hint&&eq(a.pos,target))){
    const col=eq(a.pos,l.exit)?MINT:ICE;
    for(let i of [-1,1])for(let j of [-1,1]){
     r(x+15*i-(i>0?4:0),y+15*j,6,2,col);r(x+15*i,y+15*j-(j>0?4:0),2,6,col);
    }
   }
 }
 if(target&&(hint||z.active||z.ready||l.index===0||!z.power)){
   const [x,y]=xy(target),yy=Math.max(7,y-25+Math.round(Math.sin(5*t)*2));
   const col=z.active?PINK:z.ready?MINT:GOLD;
   arrow(c,x-1,yy+1,'down',NAVY,2);arrow(c,x-1,yy-1,'down',col,2);
 }
 let [dx,dy]=xy(z.d);const [jx,jy]=xy(z.pos);
 if(Math.hypot(jx-dx,jy-dy)<25){
  const h=Math.min(32,dy-23);for(let j=0;j<h;j+=3)r(dx,dy-j,1,2,AQUA);dy-=h;
 }
 ACTORS.daemon(c,dx,dy-(!z.trip?11:0),t,!!z.trip);
 ACTORS.josh(c,jx,jy+8,screenDir(z.dir,v),!!z.next,t);
 for(const a of z.viruses){
   const [x,y]=xy(a.pos);
   lit(x,y,35,'#ff004d9c');
   for(let j=1;j<10;j++){const [u,w]=xy(along(a.path,Math.max(0,a.d-j*.09)));r(u-2,w-2,5,5,'#ff155d80')}
   for(let j=0;j<12;j++){const n=j*.524+3*t,h=10+3*Math.sin(7*t+j);r(x+Math.cos(n)*h-2,y+Math.sin(n)*h-2,4,4,PINK)}
   b(x-9,y-9,18,18,4,PINK);b(x-7,y-7,14,14,3,'#430621');icon(c,'cross',x,y,ICE);
 }
 if(!reduced)for(const p of effects){
  const f=(z.clock-p.at)/.62;if(f<0||f>1)continue;
  const [x,y]=xy(p.pos);c.globalAlpha=1-f;
  for(let i=0;i<14;i++){const a=.449*i,d=(13+i%4*5)*(1+f);r(x+Math.cos(a)*d,y+Math.sin(a)*d-12*f,2,2,p.color)}
  c.globalAlpha=1;
 }
 c.restore();
}
