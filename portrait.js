// 48-pixel radio portraits. Rasterise once on a fixed grid so scaling keeps hard edges.
const PORTRAIT = (() => {
  function draw(who) {
    const pix=Array.from({length:48},()=>Array(48));
    function dot(c,x,y) {
      if(x>=0 && x<48 && y>=0 && y<48) pix[y][x]=c;
    }
    function line(c,...p) {
      for(let i=2;i<p.length;i+=2){
        const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y,n=Math.max(1,Math.abs(dx),Math.abs(dy));
        for(let j=0;j<=n;j++) dot(c,x+Math.round(dx*j/n),y+Math.round(dy*j/n));
      }
    }
    function poly(c,...p) {
      line(c,...p,p[0],p[1]);
      for(let y=0;y<48;y++){
        const cuts=[];
        for(let j=p.length-2,i=0;i<p.length;j=i,i+=2) {
          if((p[i+1]>y)===(p[j+1]>y))continue;
          cuts.push(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1]));
        }
        cuts.sort((a,b)=>a-b);
        for(let i=0;i<cuts.length;i+=2)
          for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++)dot(c,x,y);
      }
    }
    const ink='#080f20',deep='#121d35',navy='#1d3350',steel='#436287',sky='#6bafc5',
          light='#9df9fa',aqua='#2fe6eb',white='#f4ffff',teal='#129eae';
    const base=[['#06162e','#081c33'],['#092040','#0c2a46'],['#0a304c','#0e3a56'],['#0b4360','#13516d']];
    for(let y=0;y<48;y++)for(let x=0;x<48;x++){
      const radius=Math.hypot(x-29,y-25);
      dot(base[Math.max(0,3-Math.floor(radius/9))][y%2],x,y);
    }
    for(let j=1;j<6;j++){
      const x=j*8-1;
      line('#113d59',x,0,x,47);
      line('#124561',0,x,47,x);
    }
    for(let j=0;j<5;j++)line(j===4?sky:teal,2+j*2,36,2+j*2,35-j);
    if(who==='josh'){
      const wax='#ffefd1',skin='#ffbe7c',tan='#ed8b55',sienna='#b95744',rose='#73374a',
            coat='#ed651c',trim='#ffb321',rust='#b93e1b',dark='#702837';
      // Shoulders, utility vest and raised collar behind his neck.
      poly(ink,0,47,1,43,9,38,8,32,18,30,34,31,37,36,36,39,45,43,47,47);
      poly(rust,0,47,3,43,14,37,34,32,36,36,34,40,45,44,47,47);
      poly(trim,29,33,34,32,36,36,34,40,44,44,37,44);
      poly(dark,9,34,25,31,35,35,30,45,18,45);
      poly(ink,15,30,30,34,31,39,35,47,16,47);
      poly(sienna,16,29,30,35,29,40,26,43,17,39);
      poly(rose,16,30,29,36,29,39,24,38);
      poly(tan,20,36,27,41,25,42);
      poly(navy,18,39,26,44,30,41,35,47,22,47);
      line(sky,29,42,32,41,34,47);
      poly(ink,8,33,17,35,26,40,29,47,0,47,3,42,10,39);
      poly(coat,9,34,16,36,24,40,27,47,0,47,4,42,12,39);
      poly(rust,11,36,22,41,24,46,17,42,10,41,3,45,11,39);
      poly(trim,9,34,17,36,24,40,26,45,23,41);
      line(wax,10,34,17,36,20,38);
      poly(ink,5,47,10,41,14,40,20,43,17,43,13,47);
      line(steel,7,47,12,42,15,42);
      line(navy,10,47,14,43,17,43);
      poly(ink,35,39,40,43,43,47,38,47);
      line(sky,37,40,41,44,42,47);
      line(trim,21,44,22,47);
      // Warm key light and cool reflected edge on the face.
      poly(ink,11,16,24,9,38,11,40,18,38,27,37,31,32,37,27,38,15,31,10,29,8,23);
      poly(sienna,12,16,22,9,37,11,39,18,37,28,36,31,32,36,27,37,16,30,10,28,9,23);
      poly(tan,17,17,27,11,37,13,39,18,37,27,36,30,32,36,28,36,20,30,18,25);
      poly(skin,19,18,27,13,36,11,38,20,36,29,32,35,28,35,21,29,20,26,24,24);
      poly(wax,32,15,36,14,37,19,34,18);
      poly(wax,35,23,37,22,36,27,33,26);
      line(light,39,17,38,25,36,30,33,34);
      poly(sienna,20,16,30,13,24,18,22,20,20,19);
      poly(tan,24,16,30,12,28,17,24,19);
      poly(tan,19,20,26,20,29,23,26,24,22,24);
      line(ink,19,18,23,18,28,20,26,20,22,19);
      line(ink,32,19,36,17,38,17,36,18,33,19);
      poly(wax,21,21,25,21,27,23,22,23);
      poly(wax,33,21,37,20,36,22,33,22);
      line(ink,20,21,25,21,27,22);
      line(ink,33,21,35,20,37,20);
      poly(ink,24,21,26,21,26,23,24,23);
      line(ink,35,20,35,22,36,22,36,20);
      dot('#397e8d',25,23);dot('#397e8d',35,22);
      dot(white,24,21);dot(white,35,20);
      line(tan,23,25,26,24);
      poly(tan,30,21,31,25,33,27,29,27);
      line(sienna,29,27,31,27);
      line(wax,31,23,32,26);
      line(rose,26,31,29,30,33,30);
      line(tan,29,32,31,32);
      line(wax,29,33,31,33);
      poly(tan,10,23,14,21,16,26,15,29,12,28);
      line(rose,11,25,12,24,14,25,14,27);
      // Layered windswept curls.
      poly(ink,6,25,6,21,3,22,7,16,4,17,10,10,7,9,18,6,15,4,25,4,23,1,31,4,38,2,35,6,44,7,39,10,43,13,39,13,40,18,35,15,33,12,31,17,30,13,24,17,26,13,20,18,21,15,17,20,17,26,13,22,10,23,9,27);
      poly(deep,7,21,10,14,7,15,14,9,10,9,21,7,19,5,28,5,26,3,32,5,36,4,34,7,41,7,35,9,40,12,35,11,37,14,32,10,31,14,30,11,27,14,28,11,23,14,24,11,19,15,18,13,14,17,15,14,11,20,11,17);
      poly(navy,9,14,16,9,23,7,18,10,24,9,17,12,16,11);
      poly(navy,20,6,27,6,29,5,32,7,36,7,33,9,28,8,27,10,25,8,20,9,23,7);
      line(steel,13,11,19,9);line(steel,24,6,28,7,25,7);
      line(sky,17,5,23,5);line(light,25,2,31,5,37,3);
      line(aqua,34,6,42,7,38,9);line(light,38,10,42,13);
      line(teal,34,11,38,14);line(aqua,8,12,12,10);line(teal,6,16,12,13);
      line(rust,7,22,7,25,10,29,14,30);
      // Comms piece.
      poly(ink,8,22,12,21,14,23,14,28,12,30,8,29,7,26);
      poly(navy,8,24,11,22,13,23,13,27,11,28,8,28);
      line(steel,8,26,8,23,11,22);
      line(teal,10,24,10,26,11,27,11,24);
      line(light,10,24,10,26);
      line(ink,12,28,16,32,21,32,21,31,23,31,23,32,20,32);
      line(sky,16,32,19,32);
      line(steel,21,31,22,31);dot(aqua,23,31);

    } else if(who==='director'){
      const wax='#ffd4a1',skin='#eea16d',tan='#c27258',sienna='#974557',rose='#5e314c',
            silver='#e8eeef',slate='#9fb7cd',fog='#b5cee4',iris='#1e5871';
      // Structured blazer, white collar and circuit pin.
      poly(ink,0,47,2,42,14,36,15,31,32,30,34,36,46,42,47,47);
      poly(navy,0,47,3,42,16,36,32,36,45,42,47,47);
      poly(deep,2,47,5,43,12,39,20,47);
      poly(deep,31,47,35,38,42,42,40,46,42,47);
      poly(ink,7,41,13,40,11,42,20,47,25,47,15,35);
      poly(steel,12,42,18,41,23,47);
      poly(navy,10,40,15,35,18,40);
      line(sky,1,45,3,42,13,37);
      poly(ink,33,36,38,40,35,40,37,42,31,47,28,47);
      poly(steel,32,36,36,39,33,39,35,42,29,46);
      line(sky,34,36,45,42,47,46);
      poly(slate,15,34,28,35,32,34,30,47,24,47);
      poly(white,14,34,17,33,26,41,23,45);
      poly(light,29,41,32,34,31,44);
      poly(ink,25,42,29,42,28,44,29,47,25,47,26,44);
      line(aqua,36,44,37,45,39,43);
      dot(light,36,44);
      poly(rose,16,28,30,32,29,39,26,41,17,35);
      poly(tan,17,31,25,37,28,38,26,40,18,35);
      // Face and light beneath the lenses.
      poly(ink,9,11,20,5,36,8,39,17,37,27,35,32,30,37,25,37,15,31,10,26);
      poly(sienna,10,18,18,9,34,8,38,18,36,27,34,32,30,36,25,36,14,28);
      poly(tan,14,18,27,8,35,11,37,18,36,26,33,32,30,35,25,35,18,28);
      poly(skin,16,17,25,10,34,12,37,19,35,24,36,25,32,32,29,35,26,34,23,29,20,26);
      poly(wax,24,14,30,10,34,13,36,18,32,16,31,13);
      line(light,38,16,37,22,36,26,34,31,31,34);
      line(tan,24,16,29,15,32,15);
      line(tan,23,14,28,13);
      poly(tan,27,21,29,21,30,25,31,26,26,26);
      line(wax,29,22,30,25);
      line(rose,27,26,29,26);dot(tan,30,27);
      line(sienna,21,24,24,24);line(tan,33,24,35,24);
      line(tan,24,27,22,30);line(tan,32,27,33,30);
      line(rose,24,30,27,29,30,29,32,30);
      line('#ae4054',25,30,31,30);
      line('#f58075',26,31,30,31);
      line(tan,27,32,30,32);
      line(wax,27,33,29,33);
      poly(tan,10,22,14,21,16,24,15,28,12,27);
      line(rose,12,24,13,23,14,25);
      line(light,14,28,14,29);
      // Silver undercut with sweeping fringe.
      poly(ink,11,33,9,30,8,25,5,28,7,21,4,23,6,13,9,7,17,4,24,3,28,4,33,3,39,7,41,13,39,21,34,16,31,11,27,10,22,15,17,17,15,24,12,21,10,24);
      poly(steel,10,30,9,24,7,25,9,19,5,21,7,13,10,8,18,5,26,4,29,6,34,4,39,9,40,15,39,19,34,15,31,9,27,9,22,14,16,17,15,21,13,19,10,22);
      poly(slate,6,18,8,12,12,7,22,4,28,5,24,10,18,14,12,16,10,19,13,13,16,10,10,13);
      poly(fog,7,16,10,9,18,6,27,5,24,9,18,13,23,8,17,9,11,14,15,10);
      poly(silver,8,13,12,8,21,5,26,5,17,8,14,9);
      line(white,10,10,16,7,22,6);
      poly(slate,29,6,33,4,37,7,39,12,39,17,35,14,31,8);
      poly(silver,31,6,33,5,36,7,38,13,36,10,36,13);
      line(light,34,4,39,8,40,15);
      line(sky,7,17,10,12,13,10);
      line(fog,22,9,19,12,13,15);
      line(steel,26,7,23,11,18,14);
      line(ink,17,17,20,16,26,18,22,17);
      line(ink,31,18,34,16,37,16);
      // Rectangular glasses with cool reflection at the temples.
      poly(iris,17,19,27,19,26,23,19,23);
      poly(iris,30,19,38,19,37,23,31,23);
      line(silver,20,21,22,20,25,21,21,21);
      line(silver,32,21,34,20,36,21,33,21);
      line(ink,19,20,24,20,25,21);
      line(ink,32,21,33,20,36,20);
      line(deep,23,20,23,22,24,21);line(deep,34,20,34,22,35,21);
      dot(white,23,20);dot(white,34,20);
      line(ink,12,19,27,19,28,20,30,20,31,19,39,19);
      line(ink,16,19,18,23,25,23,27,21,27,19);
      line(ink,30,19,31,23,37,23,38,20);
      line(light,17,19,20,19,18,21);
      line(aqua,21,19,19,21);
      line(light,31,19,33,19);line(teal,37,19,36,21);
      line(sky,19,23,22,23);line(sky,31,23,33,23);
      // Ear receiver and microphone.
      poly(ink,8,19,12,18,13,21,13,25,10,28,8,27);
      poly(navy,9,19,11,19,12,21,11,25,9,26);
      line(sky,8,22,9,19,11,19);
      line(aqua,10,21,10,24);dot(white,10,22);
      line(ink,11,26,14,30,19,31,21,31,21,30,19,30);
      line(steel,15,30,17,30);
      dot(aqua,21,30);
    } else {
      const blue='#087fab',dark='#06375c',ocean='#085882';
      for(let y=0;y<48;y++)for(let x=0;x<48;x++){
        const d=Math.hypot(x-24,y-23);
        if (d<24 && y%2===0) dot(d<19?'#10748a':'#145975',x,y);
        if ((x*29+y*31)%127===0) dot(teal,x,y);
      }
      line(teal,10,42,17,44,31,44,38,42);
      line(light,18,44,28,44);
      line(aqua,14,42,20,43,27,43,34,42);
      function cube(w,v,h,top,left,right,edge,glint) {
        const x=24,y=22;
        const a=x-w,b=x+w,t=y-v-h,j=y+v-h,k=y-v+h,l=y+v+h,r=y-h,s=y+h;
        poly(top,a,r,x,t,b,r,x,j);
        poly(left,a,r,x,j,x,l,a,s);
        poly(right,b,r,x,j,x,l,b,s);
        line(blue,x,t,x,k,a,s);
        line(blue,x,k,b,s);
        for(let i=a+1;i<b;i++){
          for(let m=r+1;m<s;m++){
            if((m*43+i*19)%27===0) dot(teal,i,m);
          }
        }
        line(edge,a,r,x,t,b,r,b,s,x,l,a,s,a,r,x,j,b,r);
        line(edge,x,j,x,l);
        for(const [px,py] of [[a,r],[x,t],[b,r],[a,s],[x,l],[b,s],[x,j]]){
          line(glint,px-1,py,px+1,py);line(glint,px,py-1,px,py+1);
        }
      }
      cube(18,8,10,blue,ocean,dark,light,white);
      for(const dx of [-1,1])for(const dy of [-1,1])line(teal,24+dx*17,22+dy*10,24+dx*4,22+dy*2);
      cube(10,5,6,teal,ocean,dark,aqua,light);
      line(aqua,6,12,24,20,42,12);line(aqua,24,20,24,40);
      poly(white,19,19,24,17,29,19,29,25,24,27,19,25);
      poly(light,20,20,24,22,24,26,20,24);
      poly('#63eaf8',28,20,25,22,25,26,28,24);
      line(white,24,21,24,27);
      for(const [x,y] of [[4,6],[38,4],[43,28],[13,30],[34,34],[16,11],[29,9],[4,34],[40,39]]){
        line(aqua,x-1,y,x+1,y);line(light,x,y-1,x,y+1);dot(white,x,y);
      }
    }
    return pix;
  }
  const cache={};
  return (ctx,who,x,y)=>{
    if(!cache[who]){
      const runs=[];
      draw(who).forEach((row,j)=>{
        for(let i=0,end;i<row.length;i=end){
          end=i+1;
          while(row[end]===row[i])end++;
          runs.push([row[i],i,j,end-i]);
        }
      });
      cache[who]=runs;
    }
    ctx.save();
    for(const [color,u,v,n] of cache[who]){
      ctx.fillStyle=color;
      ctx.fillRect(x+u,y+v,n,1);
    }
    ctx.restore();
  };
})();
