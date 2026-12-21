// Josh and Daemon. All coordinates are pixels in the low-resolution playfield.
const ACTORS = (() => {
  const inks = {
    k:'#080d1a', n:'#151b30', u:'#272e47', b:'#394467', g:'#667a99', h:'#adc9d3',
    a:'#6e3233', r:'#b14927', o:'#ed6c20', y:'#ffab2e', i:'#ffd561', w:'#fff3bb',
    m:'#a34e3f', s:'#dd8152', t:'#ffb66e', p:'#ffda93',
    l:'#5eb6d8', d:'#0b516a', c:'#23d8ea', e:'#c9ffff'
  };
  // Paint each strip as runs of the same ink. A period leaves a hole in the layer.
  function sprite(...rows) {
    const pixels = [];
    rows.forEach((row,j) => {
      for (let i = 0, n; i < row.length; i = n) {
        n = i + 1;
        while (row[n] === row[i]) n++;
        if (inks[row[i]]) pixels.push([inks[row[i]],i,j,n-i]);
      }
    });
    return (ctx,x,y) => {
      for (let j=0; j<pixels.length; j++) {
        const [color,dx,dy,w] = pixels[j];
        ctx.fillStyle = color;
        ctx.fillRect(x+dx,y+dy,w,1);
      }
    };
  }
  const face = sprite(
    '.......kk...kk..',
    '....kkkblkkkgk..',
    '..kklbgbubgbuuk.',
    '.klbuubuuuuuunk.',
    '.kbuunuuunununuk',
    'kbuunuunnnntnnnk',
    'kuunnnnnntsptnnk',
    'knunnntsspppptnk',
    'knnnskkssstkktsk',
    'kgbsttttttptptmk',
    'khntskkttttkkpmk',
    'kcdstnnttttnntk.',
    '.kumsssttpttssk.',
    '..kknssttattsk..',
    '....kkssstssk...',
    '......kkkkkk....'
  );
  const blink = sprite('sttttttptt','skkttttkkt');
  const nape = sprite(
    '..kk...kk.......',
    '..kgkkkglkkk....',
    '.kbugbullbbgkk..',
    '.knuuuuuubuublk.',
    'kunnununuuunuubk',
    'kbnnnnnuuuunnubk',
    'kbuunnuuuununnuk',
    'kunuunuunnnunnnk',
    'knnnnnunnunnnbgk',
    'ksnnnnnnnnnnnghk',
    'ktsnnknnnnkknnck',
    '.kmnnnnknnknnuk.',
    '..kkuknnknnukk..',
    '....kmknnnkk....',
    '.....kssmmk.....'
  );
  const profile = sprite(
    '.......kk..kk...',
    '....kkkglkklk...',
    '..kklgubbgbbgk..',
    '.kguubuuuuunukk.',
    '.kbuunuuununnubk',
    'kbuununuunnunnnk',
    'kuunnnnnnnntnnk.',
    'knunnnununtppnk.',
    'knnnnggbusttkk..',
    'knnnkhbnuutttk..',
    'knnnkcdnustknk..',
    '.knnkuuntstnntk.',
    '..knnkkstsstsk..',
    '...kknmsttttsk..',
    '.....kmmssmmk...',
    '......kkkkkk....'
  );
  const jacket = sprite(
    '.kyyyokkoyyk',
    'kiwoounnuyok',
    'kyoybohkoyuk',
    'kyoybynkyyok',
    'kiooyykkyyok',
    'kwwiihnniwwk',
    'kyooobkkoook',
    'kyoohhnkyyok',
    'koorhckkrrak',
    'krrrakggaaak',
    'knnbunbbunuk',
    '.kkkkkkkkkk.'
  );
  const back = sprite(
    '.kyyyooyyyk.',
    'kiyyooroyyik',
    'kyoobububoik',
    'kyobuuuuubyk',
    'kyouunnnuook',
    'kwwbbuuubbwk',
    'kiobuuuuuook',
    'kyyauuuuuyok',
    'koorauuuaork',
    'krrrabbbarrk',
    'knnbunnnunkk',
    '.kkkkkkkkkk.'
  );
  const pack = sprite(
    '..k.....',
    '..g.....',
    '..n.....',
    '.kkkkkk.',
    'kgbgggbk',
    'kbnccduk',
    'kbncecdk',
    'kunnnnuk',
    'kybggouk',
    'kubbnbuk',
    'kunnnnnk',
    '.kkkkkk.'
  );
  const sleeve = sprite(
    '..kk.',
    '.kiyk',
    'kyyok',
    'kyook',
    'kwwik',
    'kyork',
    'kork.',
    'kguk.',
    'kunk.',
    '.kk..'
  );
  const side = sprite(
    '.kyoyyook',
    'kyooyyiok',
    'krooruiyk',
    'krrrobuyk',
    'kroonboyk',
    'khiwbhwik',
    'krooaoook',
    'krroroook',
    'kaarorrak',
    'krrrraank',
    'knnnbbunk',
    '.kkkkkkk.'
  );
  const sidePack = sprite(
    '...k',
    '...g',
    '...n',
    '.kkk.',
    'kgbbk',
    'kbunk',
    'kcenk',
    'kbunk',
    'knbnk',
    'kunuk',
    '.knnk',
    '..kk.'
  );
  const pants = sprite(
    '.kkkk.',
    'kbbunk',
    'kgubnk',
    'kbunnk',
    'kuunnk',
    '.knnk.'
  );
  const boots = sprite(
    '.kbbk.',
    'kgubuk',
    'kunnnk',
    'kkkkkk'
  );
  const shoe = sprite(
    'kbbbuk.',
    'kuunbgk',
    'knnnnuk',
    'kkkkkkk'
  );
  const upperArm = sprite(
    '..kkk.',
    '.kiyyk',
    'kyoook',
    'kyoark',
    'kwihhk',
    'kyoork',
    '.korak',
    '..kkk.'
  );
  const foreArm = sprite(
    '.koo..',
    'kyooak',
    'koakbgk',
    '.kkkunk',
    '....kk.'
  );
  const glove = sprite('kgbk','kbuk','knnk','.kk.');
  const stride = [1,2,2,1,-1,-2,-2,-1];
  const gait = [
    // leading leg x at knee, boot x and lift, arm swing
    [ 1,  2, 0, -1],
    [ 2,  4, 0, -3],
    [ 1,  2, 0, -2],
    [ 0,  0, 0,  0],
    [-1, -2, 0,  1],
    [-1, -4, 1,  3],
    [ 0, -3, 3,  2],
    [ 2, -1, 2,  0]
  ];

  function josh(ctx,x,y,dir='down',walk=false,t=0) {
    const step = Math.floor(t*11.5)%8;
    const lift = walk ? ((step%4===0 || step%4===3)?-1:0) : (Math.cos(t*3)>.6?1:0);
    const closed = (t+.38)%4.67<.12 || (t%4.67>2.2 && t%4.67<2.29);
    const front = dir === 'down';
    const turn = dir === 'left' || dir === 'right';
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle='rgba(0,4,16,.32)';
    ctx.fillRect(-10,-1,20,5);
    ctx.fillRect(-8,-2,16,7);
    ctx.fillRect(-6,0,12,4);
    if (dir === 'left') ctx.scale(-1,1);
    ctx.translate(-10,-27);

    if (turn) {
      const leg = (near) => {
        const [k,b,l] = walk ? gait[(step+(near?0:4))%8] : (near?[-1,-2,0]:[1,1,0]);
        pants(ctx,7+k,22-Math.floor(l/2));
        pants(ctx,7+Math.round((b+k)/2),23-l);
        shoe(ctx,7+b,27-l);
      };
      const swing = walk ? gait[step][3] : -1;
      const arm = (shift) => {
        const up = Math.max(0,shift-1);
        upperArm(ctx,7+Math.round(shift*.45),15+lift);
        foreArm(ctx,6+shift,20+lift-up);
      };
      arm(-swing+2);
      leg(false);
      leg(true);
      side(ctx,5,13+lift);
      sidePack(ctx,2,11+lift);
      arm(swing);
      profile(ctx,(walk?3:2),lift);
      if (closed) {
        ctx.fillStyle = inks.t;
        ctx.fillRect((walk?14:13),10+lift,2,2);
        ctx.fillStyle = inks.k;
        ctx.fillRect((walk?14:13),11+lift,2,1);
      }
    } else {
      const cycle = walk ? stride[step]*(front ? 1 : -1) : 0;
      for (let i=0; i<2; i++) {
        const off = i?cycle:-cycle;
        const footX = 4+i*6;
        pants(ctx,footX,22+Math.min(0,off));
        boots(ctx,footX,27+off-(walk?1:0));
      }
      (front?jacket:back)(ctx,4,13+lift);
      for (let i=0; i<2; i++) {
        const off = i?-cycle:cycle;
        const reach = Math.max(0,off-1);
        ctx.save();
        if (i) { ctx.translate(20,0); ctx.scale(-1,1); }
        sleeve(ctx,reach?2:1,14+lift+Math.min(0,off));
        if (reach) glove(ctx,4,19+lift);
        ctx.restore();
      }
      (front?face:nape)(ctx,2,lift);
      if (front && closed) blink(ctx,6,10+lift);
      if (!front) {
        ctx.fillStyle=inks.k; ctx.fillRect(5,9+lift,1,8);
        ctx.fillStyle=inks.g; ctx.fillRect(5,9+lift,1,2);
        pack(ctx,6,11+lift);
      }
    }
    ctx.restore();
  }

  // Integer edges stay crisp even when the playfield itself is scaled up.
  function line(ctx,p,q,color) {
    let [x,y]=p;
    const dx=Math.abs(q[0]-x),sx=q[0]>x?1:-1;
    const dy=-Math.abs(q[1]-y),sy=q[1]>y?1:-1;
    let error=dx+dy;
    ctx.fillStyle=color;
    while (true) {
      ctx.fillRect(x,y,1,1);
      if(x===q[0] && y===q[1]) break;
      const e=2*error;
      if (e>=dy) { error+=dy; x+=sx; }
      if (e<=dx) { error+=dx; y+=sy; }
    }
  }
  // Fill the three visible faces with scanlines so they stay perfectly aligned to the wires.
  function quad(ctx,a,b,c,d,color) {
    const points=[a,b,c,d];
    ctx.fillStyle=color;
    const top=Math.min(a[1],b[1],c[1],d[1]);
    const bottom=Math.max(a[1],b[1],c[1],d[1]);
    for(let y=top;y<bottom;y++){
      let l=Infinity,r=-Infinity;
      for(let i=0;i<4;i++) {
        const p=points[i],q=points[(i+1)%4];
        if((p[1]<=y)===(q[1]<=y)) continue;
        const x=Math.round(p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]));
        l=Math.min(l,x);
        r=Math.max(r,x);
      }
      if(l<=r) ctx.fillRect(l,y,r-l+1,1);
    }
  }
  function daemon(ctx,x,y,t=0,moving=false) {
    if (!Number.isFinite(t)) t=0;
    ctx.save();
    const opacity=ctx.globalAlpha;
    ctx.translate(Math.round(x),Math.round(y));
    const phase=.5+.5*Math.sin(4*t);
    const h=(moving?6:7)+Math.round(Math.sin(3*t)*(moving ? .7 : 1.8));
    const halo=ctx.createRadialGradient(0,-h,1,0,-h,29);
    halo.addColorStop(0,'rgba(12,255,247,.88)');
    halo.addColorStop(.43,'rgba(0,235,255,'+(.28+.18*phase)+')');
    halo.addColorStop(1,'rgba(7,151,255,0)');
    ctx.fillStyle=halo;
    ctx.fillRect(-29,-29-h,58,58);
    ctx.fillStyle='rgba(11,233,255,.23)';
    ctx.fillRect(-8,1,17,4);
    ctx.fillRect(-5,0,11,6);
    ctx.fillStyle='rgba(117,255,247,.63)';
    ctx.fillRect(-7,4,3,1);
    ctx.fillRect(5,4,3,1);
    ctx.fillRect(-4,5,9,1);
    ctx.translate(0,-h);

    // Turn about the diagonal view rather than letting the projection go edge-on.
    const yaw=Math.PI*.25+.41*Math.sin(1.63*t);
    const pitch=.44+.12*Math.cos(1.3*t);
    const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    function cube(size) {
      const a=[];
      for(let i=0;i<8;i++) {
        const u=(i&1)?1:-1,v=(i&2)?1:-1,w=(i&4)?1:-1;
        a.push([Math.round(size*(u*co-w*si)),Math.round(size*(v*cp+(u*si+w*co)*sp))]);
      }
      return a;
    }
    const box=cube(6.55),core=cube(3.1+.45*phase);
    function fill(points,top,left,right) {
      quad(ctx,points[0],points[1],points[5],points[4],top);
      quad(ctx,points[4],points[5],points[7],points[6],left);
      quad(ctx,points[1],points[3],points[7],points[5],right);
    }
    function edge(points,bright,shade) {
      for(let i=0;i<8;i++) {
        for(const bit of [1,2,4]) {
          if(i&bit || i===2 || (i|bit)===2) continue;
          const near=i===5 || (i|bit)===5;
          line(ctx,points[i],points[i|bit],near?shade:bright);
        }
      }
    }
    fill(box,'#078d9f','#005b7b','#053f67');
    for(const i of [0,3,6]) line(ctx,box[2],box[i],'#0a91a9');
    for(const i of [0,1,3,4,5,6,7]) line(ctx,box[i],core[i],'#1abfcf');
    fill(core,'#4cfefe','#00bfd0','#0082ad');
    edge(core,'#77fffa','#e5ffff');
    ctx.fillStyle='#ffffff';
    ctx.fillRect(-1,-1,3,3);
    edge(box,'#bfffff','#2efdf3');
    ctx.fillStyle='#ffffff';
    for(const i of [0,1,4,5,7]) ctx.fillRect(box[i][0],box[i][1],1,1);
    for(let i=0;i<8;i++){
      const q=(i*.373+t*(moving?1.4:.75))%1;
      const px=Math.round(Math.sin(i*11.5+q)*4)+(i%2?-12:12);
      const py=10-Math.round(q*24);
      ctx.fillStyle=i%3?'#46ffff':'#daffff';
      ctx.globalAlpha=opacity*Math.min(1,4*q,4-4*q);
      ctx.fillRect(px,py,1,i%3?1:2);
    }
    ctx.restore();
  }
  return { josh, daemon };
})();
