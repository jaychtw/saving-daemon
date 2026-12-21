// Tile coordinates in the landscape plan. The portrait view transposes both layers.
// Each switch has one trunk path and one spur. A door terminal sits on a path.
const SECTORS = [
  {name:['Cold Start','冷啟動'],josh:[2,7],entry:[[2,4],[6,4]],exit:[18,4],chip:[2,1],
   walls:[[9,6]], props:['RRR 3 2','RR 6 1','V 1 1','CC 7 7','RRR 4 8','V 8 9','RRR 12 2','V 17 1','RR 16 7','C 11 8','RRC 13 9','C 12 5'],
   switches:[
    {pos:[5,6],side:[[6,2]],main:[[11,4],[14,4]]},
    {pos:[15,6],side:[[14,7],[12,7]],main:[[17,4]]}
   ],keys:[{at:[11,4],door:[9,6]}],
   tip:['Send Daemon through the wall to the lock terminal. Then walk through the open door.','讓 Daemon 穿牆抵達門禁終端，再走過打開的門。'],
   log:['02:01   Josh left a mug of coffee on the intake vent. I adjusted the fan to keep it warm.','02:01　喬許把咖啡放在進氣口。我調低了風速，幫他保溫。']},
  {name:['Dark Fiber','暗光纖'],josh:[2,2],entry:[[2,5],[5,5]],exit:[18,7],chip:[17,1],
   walls:[[8,3]],props:['VRR 3 1','RR 1 7','C 3 7','R 6 3','C 7 8','RRR 10 2','VV 10 8','C 12 4','R 14 4','RR 16 5','C 17 8','RR 12 9'],
   ups:[2,9],black:0,
   switches:[
    {pos:[5,2],side:[[5,7],[6,7]],main:[[10,5],[10,6],[13,6]]},
    {pos:[15,8],side:[[13,2],[15,2]],main:[[15,6],[15,7],[17,7]]}
   ],keys:[{at:[10,5],door:[8,3]}],
   tip:['Find the lightning bolt. The UPS restores power to dark tracks and consoles.','找到閃電符號，啟動 UPS，讓斷電的軌道和控制台恢復運作。'],
   log:['02:04   The alarms woke him. He apologized to the empty room for swearing.','02:04　警報把他吵醒了。他為了剛才那句髒話，向空無一人的機房道歉。']},
  {name:['Hot Aisle','高溫通道'],josh:[1,8],entry:[[2,6],[4,6]],exit:[18,2],chip:[10,9],
   walls:[[7,8],[13,4]],props:['RRV 1 1','C 5 4','C 6 4','RR 3 8','R 8 2','RR 10 2','V 11 5','C 12 5','RR 8 7','C 11 8','VV 14 1','RR 15 8','C 18 6'],
   fire:[[4,3],[3,3],[2,3],[2,4],[8,4],[9,4],[9,5],[15,4],[16,4],[17,4],[16,5]],
   switches:[
    {pos:[5,2],side:[[4,3]],kind:'burn',main:[[8,6],[10,6]]},
    {pos:[10,3],kind:'key',door:1,on:true,side:[[10,7],[14,7]],main:[[10,4],[12,4],[12,2],[17,2]]}
   ],keys:[{at:[8,6],door:[7,8]},{at:[14,7],door:[13,4]}],
   tip:['B needs two flips. Send Daemon down the spur to open the second door, then call it back.','B 要切換兩次。先讓 Daemon 沿支線解開第二道門，再切回主線。'],
   log:['02:06   A fire in the west aisle. I opened the sprinklers. He ran back for a photo of his kids.','02:06　西側通道起火。我開了灑水器。他跑回去拿孩子的照片。']},
  {name:['Hot Pursuit','緊追不捨'],josh:[2,8],entry:[[2,3],[4,3],[4,5],[7,5]],exit:[18,5],chip:[12,1],
   walls:[[10,7]],props:['RR 2 1','C 1 6','C 2 6','V 6 1','R 5 7','RR 7 9','V 9 3','R 11 2','RRR 13 3','V 17 2','C 12 6','R 13 8','R 14 8','RR 16 9'],
   switches:[
    {pos:[7,7],kind:'shield',side:[[7,2]],main:[[12,5],[15,5]],time:6},
    {pos:[16,7],side:[[15,6],[14,6]],main:[[17,5]]}
   ],keys:[{at:[12,5],door:[10,7]}],
   tip:['Stay at A. Flip once to launch Daemon, then flip A back before the virus arrives. The shield will catch it.','留在 A 旁。切換一次讓 Daemon 出發，趕在病毒抵達前再切回 A，讓防火牆攔截病毒。'],
   log:['02:10   The virus sent a copy of his voice asking me to open a door. It forgot to say please.','02:10　病毒模仿他的聲音，叫我開門。它忘了說「請」。']},
  {name:['Crosstalk','交互干擾'],josh:[2,2],entry:[[2,4],[4,4]],exit:[18,7],chip:[17,2],
   walls:[[6,6],[13,2]],props:['RR 4 1','RR 1 6','C 5 8','V 7 1','RR 8 3','C 11 7','C 12 7','RRR 8 9','RR 15 1','V 18 4','R 14 6','C 16 9'],
   ups:[8,8],black:1,fire:[[2,7],[3,7],[11,4],[11,5],[15,5],[16,5]],
   switches:[
    {pos:[3,8],side:[[4,2]],main:[[7,4],[7,5],[9,5]]},
    {pos:[11,2],kind:'shield',side:[[9,7]],main:[[9,6],[12,6],[12,3],[14,3],[16,3]],time:8,link:2,remote:2},
    {pos:[18,6],kind:'burn',on:true,side:[[16,5]],main:[[17,3],[17,7]],link:1}
   ],keys:[{at:[7,4],door:[6,6]},{at:[14,3],door:[13,2]}],
   tip:['B overloads at launch. Run through the second door and flip C to divert the virus at B.','B 會在放行後過載。穿過第二道門，到 C 切換線路，就能在 B 引開病毒。'],
   log:['02:12   The director called. She asked Josh to save me. I thought that was my job.','02:12　主管來電，請喬許救我。我一直以為，救人才是我的工作。']},
  {name:['Mainframe Core','主機核心'],josh:[1,2],entry:[[1,5],[3,5],[5,5]],exit:[18,5],chip:[17,9],
   walls:[[7,7],[13,4]],props:['C 3 2','RR 5 1','V 1 9','R 5 8','R 6 8','RR 8 2','C 11 4','V 9 7','RR 11 9','RR 14 1','C 17 2','V 16 8','R 18 8'],
   ups:[2,8],black:0,fire:[[2,3],[3,3],[3,4],[8,5],[9,5],[9,4],[15,7],[16,7],[17,7]],
   switches:[
    {pos:[5,3],kind:'shield',side:[[5,7]],main:[[6,5],[6,6],[8,6],[10,6]],time:6.8,remote:1},
    {pos:[11,8],kind:'key',door:1,on:true,side:[[10,3],[14,3]],main:[[12,6],[12,5],[15,5]]},
    {pos:[16,4],kind:'shield',side:[[15,2]],main:[[17,5]],time:3.7}
   ],keys:[{at:[8,6],door:[7,7]},{at:[14,3],door:[13,4]}],
   tip:['Launch at A. Flip B to divert the virus and open the door. Flip B again to return. At C, launch and flip back.','從 A 放行，切換 B 同時引開病毒並開門，再切回 B 讓 Daemon 返回。最後在 C 放行，再切回防火牆。'],
   log:['02:16   I backed up one thing before the lines went dark. His voice saying “Morning, partner.”','02:16　斷線前，我只備份了一樣東西。他說「夥伴，早啊」的聲音。']}
];
const eq=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const letter=i=>'ABC'[i];
function plan(id){
 const l=JSON.parse(JSON.stringify(SECTORS[id]));
 l.index=id;
 const rows=Array.from({length:11},(_,j)=>Array.from({length:20},(_,i)=>i*j===0||j===10||i===19?'#':'.'));
 for(const [x,hole] of l.walls)for(let j=1;j<10;j++)if(j!==hole)rows[j][x]='#';
 for(const p of l.props){const [pattern,x,y]=p.split(' ');[...pattern].forEach((ch,i)=>rows[+y][+x+i]=ch)}
 l.rows=rows.map(a=>a.join(''));
 l.nodes=l.switches.map((s,i)=>{
    const inbound=i?l.switches[i-1].main:l.entry;
    s.at=inbound.at(-1);s.on=!!s.on;s.i=i;
    s.trunk=[s.at,...s.main];s.spur=[s.at,...s.side];return s.at;
 });
 l.socket=l.switches.at(-1).main.at(-1);
 return l;
}
