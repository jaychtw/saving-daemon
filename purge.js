// Core takeover, drawn in game time so reduced motion and skipping stay local.
function takeover(c,w,h,t,still,zh){
 const mid=w/2,y=h/2-23,safe=still?1:Math.min(1,t/2.85),col=safe<.76?'#ff5065':'#66ffcf';
 const r=(...a)=>rect(c,...a);
 r(0,0,w,h,'#030c1a');
 light(c,mid,y,224,'#083955ab');
 for(let i=0;i<12;i++){
   const edge=69+Math.floor((i*15+(still?0:t*7))%170);
   const height=edge*.52;
   for(let j of [-1,1]){
    r(mid-edge,y+j*height,edge*2,1,'#1140596b');
    r(mid+j*edge,y-height,1,height*2,'#1140596b');
   }
 }
 for(let i=0;i<52;i++){
   const x0=(i*71+31)%w,y0=(i*117+21)%h;
   const pct=still?.68:((i*.187+t*.58)%1);
   c.globalAlpha=Math.min(1,3*pct)*(1-pct);
   r(mid+(x0-mid)*pct,y+(y0-y)*pct,i%3?2:4,2,AQUA);
 }
 c.globalAlpha=1;
 const extent=Math.min(w-74,340),x=mid-extent/2;
 type(c,zh?'主機核心':'MAINFRAME CORE',mid,y-111,2.1,ICE,'center');
 for(let i of [-1,1]){
  r(mid+i*83,y-63,2,126,'#4985a1');
  for(let j of [-1,1])r(mid+i*83-(i>0?15:0),y+j*63,17,2,'#7ddbea');
 }
 light(c,mid,y,105,safe<.75?'#ff175a46':'#00fff659');
 const k=still?1:t;
 c.save();c.translate(mid,y+23);c.scale(3.75,3.75);ACTORS.daemon(c,0,0,k,false);c.restore();
 if(safe<.8){
   for(let i=0;i<18;i++){
    const a=i*.349-t*1.35,d=69*(1-safe)+10,k=Math.ceil(6*(1-safe));
    r(mid+d*Math.cos(a),y+d*.8*Math.sin(a),k,k+1,PINK);
   }
   for(let i=0;i<4;i++)r(mid-77,y-59+(t*83%117)+i,154,1,i===0?'#e2ffff':'#14ece936');
 }else{
  light(c,mid,y,118,'#00f2ff32');
  cut(c,mid+30,y+19,32,32,4,NAVY);icon(c,'tick',mid+45,y+34,MINT,3);
 }
 const msg=safe<.35?(zh?'分析病毒中':'ANALYZING') :safe<.76?(zh?'隔離病毒中':'ISOLATING'):(zh?'威脅已清除':'THREAT CLEARED');
 type(c,msg,x,y+93,1.35,col);label(c,Math.floor(100*safe)+'%',x+extent,y+93,12,ICE,'right');
 for(let i=0;i<24;i++)r(x+i*extent/24,y+109,Math.floor(extent/24)-2,7,i<Math.floor(safe*24)?col:'#234461');
}
