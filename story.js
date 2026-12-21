const CALL=[
 ['director','Josh, a super virus has the Mainframe. We’ve lost every external link. Get Damon to the core. Now.','喬許，超級病毒控制了主機。所有對外連線都斷了。快帶戴蒙去核心！'],
 ['josh','Damon? The new guy? Which aisle is he in?','戴蒙？那個新人嗎？他在哪條走道？'],
 ['daemon','D-A-E-M-O-N. Still pronounced “DAY-mun.” I’m the AI in the blue cube. You’re standing on my cable.','是 Daemon，唸起來跟戴蒙一樣。我是藍色方塊裡的 AI。你正踩著我的線。'],
 ['daemon','Flip the yellow switches for me. I can pass through walls and open doors for you. Together we can stop it.','幫我切換黃色控制台。我可以穿牆，從另一邊幫你開門。我們一起阻止它。']
];
const ENDING=[
 ['daemon','Virus isolated. Neutralizing… done. All external routes restored.','病毒已隔離。正在清除……完成。所有對外連線已恢復。'],
 ['director','Tensor is back online. Good work, Josh. Did you get Damon out?','Tensor 恢復連線了。喬許，辛苦了。戴蒙救出來了嗎？'],
 ['josh','You should ask who got me out.','妳應該問，是誰救我出來的。']
];
const AFTER=[
 ['josh','I found your backup. Funny thing to save, with the whole place going down.','我找到你的備份了。整座機房都快毀了，你怎麼偏偏存了那句話？'],
 ['daemon','I wanted to know what you’d say when the lights came back.','我想知道，燈再亮起來的時候，你會說什麼。'],
 ['josh','Morning, partner.','夥伴，早啊。']
];
const BRIEFS=[
 null,
 ['daemon','The power is out. Find the yellow lightning bolt and bring the UPS online.','停電了。找到黃色閃電符號，啟動不斷電系統。'],
 ['josh','Fire on the cables. I’ll take the long way. You take the branch to that second lock.','電纜起火了。我繞遠路，你先走支線去開第二道門。'],
 ['daemon','It’s following me. Once I leave A, switch it back to the purple shield before the virus reaches A.','它追上來了。等我離開 A，趁病毒抵達前把 A 切回紫色盾牌，讓防火牆攔住它。'],
 ['daemon','B will burn out when I leave. Run through the door I open and flip C. It controls both tracks.','我離開後 B 就會燒毀。穿過我打開的門，去切換 C。它可以同時控制兩條線路。'],
 ['josh','A is about to blow. I’ll run to B to shunt the virus and open the last door. Then we make a stand at C.','A 就快燒壞了。我得跑到 B 引開病毒，打開最後一扇門。我們在 C 做最後的抵抗。']
];
const MANUAL=[
 ['arrow','Move Josh','移動喬許','Use WASD or the arrow keys. You can also tap a floor tile to walk there. Stay clear of fire.','用 WASD 或方向鍵移動，也能點地板走到指定位置。避開火焰。'],
 ['A','Route Daemon','引導 Daemon','Stand beside a yellow console and press E or Space. Tap a console to walk up and flip it. Solid tracks carry Daemon. Dashed tracks are off.','走到黃色控制台旁按 E 或空白鍵，或直接點控制台，自動走過去切換。實線可以通行，虛線尚未接通。'],
 ['lock','Work together','攜手過關','Daemon opens doors from inside. Reach the green exit together. A lock on a side branch needs a return trip.','Daemon 會從裡面開門。兩人都要抵達綠色出口。若門禁終端在支線，就得去一趟再折返。'],
 ['spark','Restore power','恢復供電','Use the lightning console to restart dark switches. A scorched line needs a bypass.','用閃電控制台恢復供電。線路燒毀時，改走其他路線。'],
 ['shield','Trap the virus','引開病毒','Once Daemon leaves a firewall junction, flip it back to the shield before the virus arrives. Assist doubles your time.','Daemon 離開後，趕在病毒到達前將路口切回盾牌。輔助模式會給你雙倍時間。'],
 ['mem','Recover memories','找回記憶','Step on the purple chip in each sector to read a private memory. Find all six for an extra ending scene.','踩上各區的紫色晶片，讀取一段記憶。集滿六個就能解鎖額外結局片段。']
];
