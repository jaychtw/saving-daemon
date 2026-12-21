// Tensor Data Center · deterministic, pixel-aligned environment pass.
// Paint the geometry once per sector. Only the status lamps and impellers tick.
const ENV=(()=>{
  const ink='#060d18',black='#030914',blue='#112337',rim='#54718b',steel='#344a61';
  const amber='#dfa04c',gold='#ffcd6f';
  let c,seed,x,y,events=[],key='';
  const r=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(x+a,y+b,w,h)};
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
  const one=arr=>arr[rand(arr.length)];
  function bevel(a,b,w,h,cut,col){
    r(a,b+cut,w,h-cut*2,col);
    for(let i=0;i<cut;i++){
      r(a+cut-i,b+i,w-2*cut+i*2,1,col);
      r(a+cut-i,b+h-1-i,w-2*cut+i*2,1,col);
    }
  }
  function glow(a,b,rad,color){
    const light=c.createRadialGradient(x+a,y+b,0,x+a,y+b,rad);
    light.addColorStop(0,color);light.addColorStop(1,'rgba(0,0,0,0)');
    r(a-rad,b-rad,2*rad,2*rad,light);
  }
  function stripe(a,b,w,h,col=amber){
    r(a,b,w,h,ink);
    for(let i=0;i<h;i++)for(let j=0;j<w;j++)
      if(((j+i)&7)<4) r(a+j,b+i,1,1,col);
  }
  function lamp(a,b,w,cold){
    r(a-1,b-1,w+2,4,ink);r(a,b,w,2,cold?'#54caf1':'#ea782b');
    r(a+1,b,w-2,1,cold?'#c3f7ff':'#ffe1a0');
    glow(a+Math.floor(w/2),b,18,cold?'#43bcff55':'#ff942f66');
  }
  function blink(a,b,w,col){
    events.push([x+a,y+b,w,col,rand(2048)]);
  }
  function wire(path,color){
    for(let i=2;i<path.length;i+=2){
      let a=path[i-2],b=path[i-1],u=path[i],v=path[i+1];
      const n=Math.max(Math.abs(u-a),Math.abs(v-b));
      for(let j=0;j<=n;j++)r(Math.round(a+(u-a)*j/n),Math.round(b+(v-b)*j/n),1,1,color);
    }
  }
  function floorTile(i,j,idx){
    const base=one(['#243348','#203045','#233449','#233246','#233448','#213145']);
    r(0,0,32,32,'#142335');
    r(1,1,31,31,base);
    r(2,1,29,1,'#789cb524');r(1,2,1,29,'#a1bfe10d');
    r(2,31,29,1,'#08111f47');r(31,1,1,30,'#09132639');
    // Two scales of panel wear. Keep the middle of each tile quiet for the rails.
    for(let k=0;k<14;k++)
      r(2+rand(25),2+rand(28),1+rand(4),1,rand(3)?'#080e1a1a':'#9ab6cb12');
    if(rand(5)){
      r(2,2,2,1,'#132235');r(29,29,1,1,'#0f1a2c');
      r(2,3,1,1,'#37485a');
    }
    if(rand(8)===0){
      r(4,5,10,1,'#a3bed01f');r(4,7,7,1,'#a3bed01a');
      r(25,22,1,5,'#889aa61a');r(27,22,1,5,'#889aa61a');
    }
    if(rand(21)===0){
      bevel(3,3,27,26,3,'#36495a');bevel(3,3,27,25,3,'#131f2f');
      for(let u=6;u<27;u+=3)for(let v=6;v<27;v+=8){
        r(u,v,2,6,'#29394b');r(u,v,1,6,'#344657');
      }
    }
    if((j+idx)%5===2 && (i+2*idx)%7===4){
      for(let n=0;n<3;n++)r(19+n*3,3,2,3,'#5a605d88');
    }
  }
  function shadow(type){
    const s=type==='#'?0:2;
    r(s-3,-2,38-2*s,39,'#02081337');r(s-1,0,35-2*s,35,'#02071473');
    r(s+3,6,34-2*s,33,'#0409165c');r(s+6,10,33-2*s,32,'#04091639');
    if(type==='R')r(3,28,27,7,'#01061088');
  }
  function rack(i,j,idx){
    const warm=(i+2*j+idx)%5===0;
    const led=warm?'#f3a347':'#5bd3fc',led2=warm?'#aa5432':'#3474ac';
    bevel(0,-3,32,36,2,black);r(1,-2,30,32,'#192e46');
    // Chromed top lip, cooling slots and a tiny asset tag.
    r(2,-3,28,1,rim);r(2,-2,28,5,'#293e58');r(3,-2,2,5,steel);
    for(let j=7;j<=21;j+=2)r(j,-1,1,3,'#122135');
    r(24,-1,4,2,'#90a1ac');r(24,0,3,1,steel);
    r(2,3,28,1,'#486683');r(2,4,28,27,ink);
    r(1,4,1,26,'#3d5168');r(3,5,1,24,'#21344b');r(28,4,2,26,'#1b3049');
    r(29,5,1,24,'#334456');r(4,30,24,1,'#203550');
    for(let k=0;k<5;k++){
      const b=5+k*5;
      r(5,b,22,4,k%2?'#15263c':'#1b2c43');r(5,b,22,1,'#2b445b');
      r(5,b+1,1,2,'#547089');r(26,b+1,1,2,'#435870');
      for(let a=8;a<=16;a+=2)r(a,b+1,1,2,black);
      if(rand(3))r(18,b+2,3,1,led2);
      r(22,b+2,2,1,rand(3)?led:led2);r(24,b+2,1,1,k===1?amber:ink);
      if(rand(3)===0)blink(18,b+2,2,led);
    }
    if(rand(3)===0){
      wire([8,7,8,11,13,16,13,25,11,27],black);
      wire([7,7,7,11,12,16,12,25,10,27],warm?'#ae5434':'#3b6c9b');
    }
    r(1,27,2,3,ink);r(2,28,1,1,'#7d91a0');
    glow(23,17,18,warm?'#ff76361b':'#28a9f725');
    glow(20,32,15,warm?'#ff7d2814':'#249dff22');
    blink(22,7+rand(5)*5,2,'#d8fcff');
  }
  function crate(){
    const warm=rand(4)!==0;
    const face=warm?'#7e4b2c':'#33485a',edge=warm?'#bd8045':'#536c84';
    const lip=warm?'#eaaa5c':'#788fa3',shade=warm?'#482b28':'#1a2b3d';
    bevel(1,3,30,29,3,ink);bevel(2,4,28,26,2,shade);r(4,23,24,6,face);
    bevel(1,2,30,23,3,ink);bevel(2,3,28,20,2,edge);r(5,3,22,1,lip);
    bevel(4,5,24,16,2,shade);bevel(5,6,22,14,2,face);
    for(let j=0;j<4;j++)r(8,8+3*j,16,1,shade);
    for(const a of [6,22]){
      r(a,3,4,27,ink);r(a+1,3,2,19,steel);r(a+1,4,1,17,rim);
      r(a+1,22,2,7,'#1a283a');r(a,21,4,3,'#697481');r(a+1,22,2,1,ink);
    }
    r(13,23,6,2,ink);r(14,23,4,1,rim);
    r(12,9,8,6,shade);r(13,10,6,4,'#c7b389');
    r(14,11,3,1,face);r(14,12,4,1,face);
  }
  function rotor(a,b,phase){
    for(let j=0;j<5;j++){
      const angle=phase+j*Math.PI*2/5;
      for(let k=3;k<9;k++){
        const u=Math.round(a+k*Math.cos(angle+k*.08)),v=Math.round(b+k*Math.sin(angle+k*.08));
        r(u-1,v-1,3,3,k===8?'#42576a':'#2a3b4d');
      }
    }
    bevel(a-2,b-2,5,5,1,ink);r(a-1,b-1,3,3,'#5b7481');r(a,b,2,2,steel);
  }
  function vent(){
    bevel(0,0,32,32,3,ink);bevel(1,1,30,29,2,blue);bevel(1,0,30,27,3,rim);
    bevel(2,1,28,25,2,steel);r(4,0,24,1,'#708ca5');
    bevel(4,2,24,23,6,'#60758a');bevel(4,2,24,22,6,ink);
    bevel(5,3,22,20,5,'#152235');bevel(6,4,20,18,5,'#090f1b');
    rotor(16,13,rand(6));
    events.push([x+16,y+13,0,null,rand(12)]);
    for(let a=6;a<27;a+=3)r(a,27,2,3,black);
    r(3,3,2,2,ink);r(27,3,2,2,ink);r(3,22,2,2,ink);r(27,22,2,2,ink);
    r(4,27,1,2,'#50bfea');r(26,27,2,1,amber);
  }
  // Pipe runs use a shared longitudinal highlight so multiple wall tiles read as one assembly.
  function pipe(vertical,a,b,len,warm=false){
    const cols=warm?['#160f17','#a55733','#da8c4b','#8c422c','#542e25',ink]:[ink,'#354e69','#607c96','#2c455e','#17283e',ink];
    for(let k=0;k<6;k++){
      if(vertical)r(a+k,b,1,len,cols[k]);else r(a,b+k,len,1,cols[k]);
    }
  }
  function clamp(vertical,a,b){
    if(vertical){
      r(a,b,9,5,ink);r(a,b+1,9,3,steel);r(a+2,b+1,4,1,rim);r(a+2,b+3,5,1,'#1d2b41');
    }else{
      r(a,b,5,9,ink);r(a+1,b,3,9,steel);r(a+1,b+1,1,5,rim);r(a+3,b+1,1,6,'#1d2b41');
    }
  }
  function wall(i,j,level){
    const row=level.rows,idx=level.index|0;
    const north=row[j-1]?.[i]==='#', south=row[j+1]?.[i]==='#', west=row[j][i-1]==='#',east=row[j][i+1]==='#';
    const top=j===0, bottom=j===row.length-1, side=i===0||i===row[0].length-1;
    const h=top?10:bottom||south?32:20;
    const cold=(i+j*3+idx*2)%7>=(1+idx%3);
    r(0,0,32,32,ink);r(0,0,32,h,'#24384d');
    // Vertical columns and cable looms.
    if((north||south)&&!top&&!bottom){
      r(0,0,2,h,ink);r(2,0,1,h,'#4a6177');r(29,0,1,h,'#506377');r(30,0,2,h,ink);
      r(6,0,20,h,'#0b1625');pipe(true,7,0,h);pipe(true,19,0,h,side&&i===0);
      r(14,0,1,h,'#223855');r(16,0,1,h,'#915139');
      clamp(true,5,4);clamp(true,18,4);
      if(!north){
        bevel(1,0,30,8,1,ink);r(2,1,28,1,rim);r(3,2,26,4,steel);
        stripe(6,2,20,4,'#c58a40');
      }
      if(!south){
        r(2,15,28,5,ink);r(3,15,26,1,rim);r(3,16,26,3,steel);
        r(7,16,2,2,blue);r(23,16,2,2,blue);
      }
      if((j+idx+Math.floor(i/3))%4===1 && h===32){
        bevel(3,8,26,17,3,ink);bevel(4,8,24,15,2,'#344758');r(6,8,19,1,rim);
        stripe(6,10,19,4,'#bc773d');r(6,16,19,5,blue);
        for(let a=7;a<25;a+=3)r(a,17,1,3,black);
      }else if(h===32&&(j+i*3+idx)%4===2){
        // Service hatch over one side of the pipe well.
        bevel(4,8,16,22,2,ink);bevel(5,8,14,20,2,steel);
        r(7,8,10,1,rim);r(7,11,10,13,blue);r(7,25,4,1,'#8291a2');
        for(let v=12;v<23;v+=2)r(8,v,8,1,ink);
        r(14,25,2,1,amber);
        wire([21,12,24,15,24,24,20,28,20,30],black);
        wire([20,12,23,15,23,24,19,28,19,30],'#a86a3c');
      }
      if(side&&(j+(i?2:0))%3===1){
        const a=i?1:29;
        r(a-1,8,4,16,ink);r(a,10,2,12,cold?'#65c8e5':'#fd903e');r(a+(i?0:1),11,1,9,cold?'#bcf1ff':gold);
        glow(a,16,36,cold?'#47bcec3f':'#f27c3240');
      }
    }
    if(west||east||(!south&&!north)){
      if(!north||top||bottom){r(0,0,32,1,ink);r(0,1,32,1,'#50677b');r(0,2,32,1,'#2a415c')}
      const start=west?0:4,end=east?32:28;
      pipe(false,start,top?1:4,end-start);clamp(false,west?4:7,top?0:3);
      if(top){r(0,8,32,2,black);r(1,8,29,1,steel)}
      else{
        r(start,11,end-start,2,ink);r(start,11,end-start,1,'#152332');
        if(bottom||south){
          pipe(false,start,14,end-start,bottom);pipe(false,start,21,end-start);
          clamp(false,20,13);clamp(false,20,20);r(0,29,32,3,ink);
          if((i+idx)%5===2){
            bevel(1,3,30,22,3,ink);bevel(2,4,28,19,2,'#334961');
            r(5,4,22,1,rim);stripe(4,7,24,5,'#bd8343');
            for(let k=0;k<3;k++)r(6,14+2*k,20,1,blue);
          }
          if(bottom&&(i+idx)%5===0)lamp(7,1,18,false);
        }else{
          r(1,14,30,5,steel);r(2,14,28,1,rim);
          if(rand(3)===0)stripe(6,15,20,4,'#c08c4d');
          else for(let a=5;a<=24;a+=3)r(a,16,2,2,'#172738');
        }
      }
      if(!west){r(0,0,2,h,ink);r(2,1,2,h-2,rim)}
      if(!east){r(29,0,2,h,blue);r(31,0,1,h,ink)}
    }
    if(h<32){
      r(0,h,32,32-h,black);r(0,h,32,1,rim);r(1,h+1,30,1,'#344963');
      r(2,h+3,28,28-h,'#16263a');r(2,29,28,1,'#2b4257');
      r(0,h,3,31-h,blue);r(1,h,1,30-h,'#384d63');
      r(29,h,3,31-h,'#19283d');r(30,h,1,30-h,'#304761');
      if(top && (i+idx)%5===1){
        r(4,14,24,14,steel);r(5,15,22,12,ink);stripe(6,16,20,5,'#c88841');
        r(7,23,8,2,steel);r(17,23,3,2,amber);r(22,23,3,2,blue);
      }else if(top && (i+idx)%5===3){
        pipe(false,3,15,26);pipe(false,3,22,26);clamp(false,11,14);clamp(false,11,21);
      }else{
        r(5,h+3,22,26-h,'#0b1525');
        for(let a=7;a<=25;a+=3){r(a,h+4,1,24-h,'#34475c');r(a+1,h+4,1,24-h,'#202e42')}
      }
      if(top?(i+idx)%4===2:(i+j+idx)%3===1){
        lamp(6,h+2,20,cold);
        for(let k=0;k<10;k++)r(6-k,h+5+4*k,20+2*k,4,cold?'#50c8ff09':'#ffa8490c');
        glow(16,h+16,47,cold?'#239fff38':'#f1792840');
      }
    }
    if((top||bottom)&&side){
      bevel(0,0,32,31,3,ink);bevel(2,2,28,25,2,steel);r(5,2,22,1,rim);
      bevel(5,5,22,19,2,blue);stripe(7,7,18,4,'#b97439');
      for(let a=7;a<25;a+=3)r(a,14,2,7,ink);
      r(1,27,30,2,'#1d3148');
    }
  }
  function draw(ctx,level){
    const {rows}=level,idx=level.index|0,w=rows[0].length,h=rows.length;
    c=ctx;c.save();events=[];key=rows.join('')+idx;
    function each(pass){
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        x=32*i;y=32*j;seed=((i+1)*36347^(j+1)*100973^(idx+1)*70151)>>>0;
        pass(i,j,rows[j][i]);
      }
    }
    each((i,j,q)=>{if(q!=='#')floorTile(i,j,idx)});
    x=y=0;
    const hues=['#5085ba24','#3469b126','#b86b3e24','#5366a628','#944b442c','#73589928'];
    glow(Math.round(w*6.5),Math.round(h*11.1),218,hues[idx%hues.length]);
    glow(Math.round(w*24.8),Math.round(h*21.8),205,idx%2?'#27698734':'#267bb31a');
    each((i,j,q)=>{
      if('#RCV'.includes(q))shadow(q);
      if((q==='R'||q==='V')&&rows[j+1]?.[i]==='.'&&rand(3)===0){
        const cable=[4,28,4,34,10,40,18,40,24,34,24,30];
        wire(cable,black);y++;wire(cable,'#0b1824');y-=2;
        wire(cable,rand(2)?'#536377':'#844734');
      }
      if((q==='R'||q==='V')&&rows[j-1]?.[i]==='.'&&rand(2)===0){
        r(1,-8,30,3,'#131e2e');stripe(1,-8,30,3,'#8d673c');
      }
      if(q==='.'&&(i===1||i===w-2)&&(j+idx)%4!==1){
        const side=i===1?5:26;
        r(side,0,1,32,'#e8b25b35');
        if((j+idx)%4===2)r(i===1?5:21,0,6,1,'#e8b25b35');
        if((j+idx)%4===0)r(i===1?5:21,31,6,1,'#e8b25b35');
      }
    });
    each((i,j,q)=>{
      if(q==='#')wall(i,j,level);
      else if(q==='R')rack(i,j,idx);
      else if(q==='C')crate();
      else if(q==='V')vent();
    });
    x=y=0;
    for(let n=0;n<9;n++){
      const d=4*n,a=w*32-2*d,b=h*32-2*d;
      r(d,d,a,4,'#03081510');r(d,d+b-4,a,4,'#03081510');
      r(d,d+4,4,b-8,'#03081510');r(d+a-4,d+4,4,b-8,'#03081510');
    }
    c.restore();c=null;
  }
  function lights(ctx,level,t){
    if(!events.length||key!==level.rows.join('')+(level.index|0))return;
    c=ctx;c.save();
    for(const [a,b,w,col,s] of events){
      x=a;y=b;
      if(w===0){
        bevel(-10,-9,20,18,5,'#090f1b');rotor(0,0,Math.floor(t*11+s)*.126);
      }else if((((Math.floor(t*5+s)*1103515245)>>>19)&15)<4)r(0,0,w,1,col);
    }
    c.restore();c=null;
  }
  return {draw,lights};
})();
