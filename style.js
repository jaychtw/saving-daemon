// Original block lettering for the title. Each hexadecimal row is ten pixels wide.
const MARK={
 S:'0ff 1ff 3ff 3c0 3c0 3fc 1fe 0ff 00f 00f 3ff 3fe 3fc',
 A:'0fc 1fe 3ff 38f 38f 38f 3ff 3ff 3ff 38f 38f 38f 38f',
 V:'38f 38f 38f 38f 38f 38f 38f 38f 38f 1de 1fe 0fc 078',
 I:'3ff 3ff 3ff 078 078 078 078 078 078 078 3ff 3ff 3ff',
 N:'387 3c7 3e7 3e7 3f7 3ff 3ff 3bf 39f 39f 38f 387 387',
 G:'0ff 1ff 3ff 3c0 3c0 3df 3df 3df 38f 38f 3ff 1ff 0ff',
 D:'3fc 3fe 3ff 38f 38f 38f 38f 38f 38f 38f 3ff 3fe 3fc',
 E:'3ff 3ff 3ff 3c0 3c0 3fc 3fc 3fc 3c0 3c0 3ff 3ff 3ff',
 M:'387 3cf 3ff 3ff 3ff 3ff 3bf 3b7 387 387 387 387 387',
 O:'0fc 1fe 3ff 38f 38f 38f 38f 38f 38f 38f 3ff 1fe 0fc'
};
function titleArt(c,x,y,width){
 c.save();c.translate(x,y);c.scale(width/268,width/268);
 const word=(str,y,cyan)=>{
  const grad=c.createLinearGradient(0,y,0,y+45);
  const cols=cyan?['#a1ffff','#66fffa','#26f3ed','#12e8ea','#13d1eb']:['#fff','#fff','#effbff','#d9eaf8','#c0d9f0'];
  [0,.16,.54,.55,1].forEach((k,i)=>grad.addColorStop(k,cols[i]));
  for(let pass=0;pass<4;pass++)for(let j=0;j<6;j++){
    const data=MARK[str[j]].split(' ').map(s=>parseInt(s,16));
    for(let v=0;v<13;v++){
     const top=y+Math.round(v*3.42),h=Math.round((v+1)*3.42)-Math.round(v*3.42);
     for(let a=0;a<10;a++)if(data[v]&(512>>a)){
       const xx=j*45+a*4;
       if(pass===0)rect(c,xx-2,top-2,8,h+10,'#030e1b');
       if(pass===1)rect(c,xx,top+5,4,h,cyan?'#075477':'#324568');
       if(pass===2)rect(c,xx,top+2,4,h,cyan?'#0695ac':'#7195b9');
       if(pass===3){
        rect(c,xx,top,4,h,grad);
        if(!(data[v-1]&(512>>a)))rect(c,xx,top,4,1,cyan?'#e4ffff':'#ffffff');
        if(!(data[v+1]&(512>>a)))rect(c,xx,top+h-1,4,1,cyan?'#00bccf':'#a5cbe2');
       }
     }
    }
  }
 };
 word('SAVING',0,false);word('DAEMON',55,true);
 for(const [a,b,w,col] of [[-6,13,14,ICE],[56,38,12,'#b2c5dd'],[259,26,11,ICE],[42,67,7,AQUA],[253,93,20,'#00deee'],[-9,88,13,'#11e4ed'],[-14,88,3,'#2deae8'],[115,100,16,'#039db5']])rect(c,a,b,w,2,col);
 c.restore();
}
// Pixel type for display labels. Body copy keeps native CJK and Latin glyphs.
const TYPE={A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'111111110a0a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',' ':'00000000000000',0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',':':'00040400040400','/':'01010204081010','-':'0000001f000000','.':'00000000000606','?':'0e110102040004'};
function type(c,text,x,y,size,col,align='left',gap=1.4){
 text=String(text).toUpperCase();
 if([...text].some(ch=>!TYPE[ch])){label(c,text,x,y,size*8.6,col,align);return}
 const w=((5+gap)*text.length-gap)*size;
 x-=align==='left'?0:align==='right'?w:w/2;
 for(const ch of text){
   const row=TYPE[ch];
   for(let j=0;j<7;j++){
    const bits=parseInt(row.slice(j*2,j*2+2),16);
    for(let i=0;i<5;i++)if(bits&(16>>i)){
     const xx=Math.round((x+i*size)*2)/2,yy=Math.round((y+(j-3.5)*size)*2)/2;
     c.fillStyle=col;c.fillRect(xx,yy,Math.round((x+(i+1)*size)*2)/2-xx+.15,Math.round((y+(j-2.5)*size)*2)/2-yy);
    }
   }
   x+=(5+gap)*size;
 }
}
function font(c,n,bold=600){
 c.font=bold+' '+n+'px "Menlo","Consolas","PingFang TC","Heiti TC","Microsoft JhengHei",monospace';
}
function label(c,text,x,y,n,col=ICE,align='left',max=1000,bold=600){
 c.fillStyle=col;font(c,n,bold);c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y+.8,max);
}
function lines(c,text,x,y,n,max,col=ICE,line=n*1.52,bold=500){
 font(c,n,bold);let buf='',j=0;
 const words=text.match(/[a-zA-Z0-9.’:!?,“”'\-]+\s*|.\s*/gu)||[];
 for(const word of words){
   if(buf&&c.measureText(buf+word).width>max&&!/^[，。、？！]/u.test(word)){
    label(c,buf,x,y+j*line,n,col,'left',max,bold);buf='';j++;
   }
   buf+=word;
 }
 if(buf)label(c,buf,x,y+j*line,n,col,'left',max,bold);
 return j+1;
}
function logo(c,x,y){
 const mark=['..####...####.','...###..##..##','...###.###....','...###.###....','#..###.###....','##.###..##..##','.####....####.'];
 mark.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='#')rect(c,x+i,y+j,1,1,i<6?ICE:AQUA)}));
}
function plate(c,x,y,w,h,border='#425b70',fill='#0b1a2b',d=3){
 cut(c,x,y,w,h,d,border);cut(c,x+1,y+1,w-2,h-2,d-1,fill);
}
function fade(c,w,h,a=.71){rect(c,0,0,w,h,'rgba(1,6,16,'+a+')')}
