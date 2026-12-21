'use strict';
// Run with node test.cjs. The tests use the same two game scripts as the HTML build.
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const assert = require('node:assert/strict');
const source = ['sectors.js', 'engine.js'].map(file => fs.readFileSync(path.join(__dirname, file), 'utf8')).join('\n');
const {Sector, SECTORS, plan, eq} = new Function(source + '\nreturn {Sector, SECTORS, plan, eq};')();

const direction = (p,q) => q[0] > p[0] ? 'right' : q[0] < p[0] ? 'left' : q[1] > p[1] ? 'down' : 'up';
const distance = (p,q) => Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1]);
function tiles(route) {
  const result = [route[0]];
  for(let i=1;i<route.length;i++) {
    const a=route[i-1], b=route[i];
    assert.ok((a[0]===b[0]) !== (a[1]===b[1]), 'Rails are orthogonal and nonzero');
    const dx=Math.sign(b[0]-a[0]), dy=Math.sign(b[1]-a[1]);
    for(let j=1;j<=distance(a,b);j++)result.push([a[0]+dx*j, a[1]+dy*j]);
  }
  return result;
}

function geometry(id) {
  const l=plan(id), g=new Sector(id);
  assert.equal(l.rows.length,11);
  for(const row of l.rows)assert.equal(row.length,20);
  const solid=[...g.actions.map(a=>a.pos),l.chip,l.exit,l.josh,...l.keys.map(k=>k.door),...(l.fire||[])];
  assert.equal(new Set(solid.map(String)).size,solid.length,'No stacked floor objects');
  for(const p of solid)assert.equal(l.rows[p[1]][p[0]],'.', 'Floor object intersects scenery at '+p);
  for(const k of l.keys) {
    assert.equal(g.pass(k.door),false);
    const [x,y]=k.door;
    for(const p of [[x-1,y],[x+1,y]])assert.ok(g.pass(p)&&!g.burning(p),'Clear doorway at '+p);
  }
  for(const a of g.actions)assert.equal(g.pass(a.pos),false);
  const routes = [l.entry,...l.switches.flatMap(s=>[s.trunk,s.spur])];
  const burnt = l.switches.filter(s=>s.kind==='burn').map(s=>s.spur.at(-1));
  const all=routes.flatMap(tiles);
  for(const p of all) {
    assert.ok('.#'.includes(l.rows[p[1]][p[0]]),'Cable intersects machinery at '+p);
    assert.ok(!g.actions.some(a=>eq(a.pos,p)),'Cable underneath a console at '+p);
    if(g.burning(p))assert.ok(burnt.some(f=>eq(f,p)), 'Live rail crosses fire at '+p);
  }
  for(const k of l.keys)assert.ok(all.some(p=>eq(p,k.at)), 'Door terminal on a rail');
  for(const p of burnt)assert.ok(g.burning(p),'Scorched branch ends at an actual fire');
  for(const p of [l.entry[0],...l.nodes,l.socket,...l.keys.map(k=>k.at)])
    assert.equal(l.rows[p[1]][p[0]],'.','Network landmark must be visible at '+p);
}

// Controls send actual commands. No game state, positions or unlocks are injected.
function player(id,{keyboard=false,hz=60,assist=false}={}) {
  const events=[], dt=1/hz;
  const g=new Sector(id,(name,pos)=>events.push({name,pos,time:g.clock}),assist);
  const l=g.l;
  const count=name=>events.filter(e=>e.name===name).length;
  function wait(predicate,label,dir) {
    for(let i=0;i<30*hz&&!predicate()&&!g.result;i++)g.tick(dt,dir);
    assert.ok(predicate(), `${l.name[0]}: ${label} at t=${g.clock.toFixed(2)} Josh=${g.j} Daemon=${g.d} result=${g.result}`);
  }
  function go(point) {
    const consoleHere=g.actions.some(a=>eq(a.pos,point));
    const route=g.route(point,consoleHere);
    assert.ok(route,'Reachable target '+point+' from '+g.j);
    for(const p of route)if(!eq(p,point))assert.ok(!g.burning(p),'Pathfinding avoids fire');
    if(consoleHere)wait(()=>g.cool<=0,'cooldown');
    if(keyboard) {
      for(const p of route) {
        g.tick(dt,direction(g.j,p));
        wait(()=>eq(g.j,p),'walk to '+p);
      }
      if(consoleHere){assert.ok(eq(g.near()?.pos,point),'Adjacent console');g.use()}
    } else {
      g.tap(point);
      wait(()=>!g.auto&&!g.next&&!g.steps.length,'tap route to '+point);
    }
    if(consoleHere)assert.equal(distance(g.j,point),1);
    else assert.deepEqual(g.j,point);
  }
  return {g,l,count,wait,go,events};
}

function solve(id,options={}) {
  const {g,l,count,wait,go,events}=player(id,options);
  assert.equal(g.ready,false);
  assert.equal(g.route(l.exit),null);
  g.tap(l.exit);
  assert.equal(count('blocked'),1);
  g.use();
  assert.equal(count('near'),1);
  for(const s of l.switches) {
    if(s.i===l.black) {
      wait(()=>g.node===s.i&&!g.trip,"arrival at the unpowered junction");
      go(s.pos);
      assert.equal(count('dark'),1);
      assert.equal(g.power,false);
      assert.equal(s.on,false);
      go(l.ups);
      assert.ok(g.power);
      go(l.ups);
      assert.equal(count('online'),1);
    }
    if(s.i>0&&l.switches[s.i-1].remote===s.i&&s.kind==='key')continue;
    if(s.link!=null && s.link<s.i) {
      assert.equal(s.on,true,'Linked downstream switch aligned by the shunt');
      continue;
    }
    wait(()=>g.node===s.i&&!g.trip,'arrival at switch '+s.i);
    if(s.kind==='key') {
      const lock=l.keys[s.door];
      assert.ok(!lock.open);
      go(s.pos);
      assert.equal(s.on,false);
      if(!options.earlyRecall)wait(()=>g.spur&&lock.open,'unlock key spur');
      go(s.pos);
      assert.equal(s.on,true);
      wait(()=>lock.open&&g.pass(lock.door),'key terminal releases door');
    } else {
      go(s.pos);
      assert.equal(s.on,true);
    }
    if(s.kind==='shield') {
      assert.equal(g.active?.i,s.i,'Incoming pursuit');
      const v=g.active, window=s.time*(options.assist?2:1);
      assert.ok(Math.abs(v.n/v.speed-window)<1e-6);
      if(options.miss===s.i) {
        wait(()=>!!g.result,'missed shunt');
        assert.equal(g.result,'virus');
        assert.equal(count('miss'),1);
        assert.equal(count('virus'),1);
        assert.equal(g.ready,false);
        return;
      }
      if(s.remote!=null) {
        const c=l.switches[s.remote];
        assert.deepEqual(g.target(),c.pos);
        go(s.pos);
        assert.equal(count('tripped'),1);
        assert.ok(s.on);
        wait(()=>l.keys[s.i].open,'open passage to linked console');
        go(c.pos);
        assert.equal(c.on,s.link!=null);
        if(c.kind==='key'){
          wait(()=>g.spur&&l.keys[c.door].open,'detour to terminal');
          go(c.pos);
          wait(()=>g.node===c.i+1,'return from terminal');
        }
      } else {
        wait(()=>v.d/v.n>.7,'approaching virus');
        go(s.pos);
      }
      assert.equal(s.on,false,'Shunt to firewall');
      wait(()=>!g.viruses.includes(v),'virus purged');
      assert.equal(g.result,'');
    }
  }
  wait(()=>g.ready,'trunk secured');
  assert.equal(count('unlock'),l.keys.length);
  for(const k of l.keys)assert.ok(k.open&&g.pass(k.door),'Each physical door unlocked');
  assert.deepEqual(g.d,l.socket);
  assert.equal(g.purged,l.switches.filter(s=>s.kind==='shield').length);
  assert.equal(count('shunt'),g.purged);
  assert.equal(count('purge'),g.purged);
  assert.equal(count('power'),Number(!!l.ups));
  assert.equal(count('switch'),g.flips);
  assert.equal(count('exit'),1);
  assert.equal(g.result,'','Josh must also reach the exit');
  go(l.chip);
  go(l.chip);
  assert.equal(count('log'),1,'Single pickup');
  for(const a of g.actions)assert.ok(g.route(a.pos,true),'All consoles accessible');
  go(l.exit);
  assert.equal(g.result,'clear');
  assert.equal(count('clear'),1);
  const n=events.length;
  g.tap(l.josh);g.use();g.tick(.1,'left');
  assert.equal(events.length,n,'Completion is terminal');
}

for(const [id,l] of SECTORS.entries()) {
  const name=(id+1)+' '+l.name[0];
  test(name+' / geometry',()=>geometry(id));
  test(name+' / tap',()=>solve(id));
  test(name+' / keyboard + assist',()=>solve(id,{keyboard:true,hz:30,assist:true}));
  test(name+' / low frame rate + early recall',()=>solve(id,{hz:15,earlyRecall:true}));
  if(l.fire)test(name+' / hazard and clean retry',()=> {
    const {g,go,count}=player(id);
    const fire=l.fire.find(p=>g.route(p));
    assert.ok(fire);
    go(fire);
    assert.equal(g.result,'fire');
    assert.equal(count('fire'),1);
    solve(id);
  });
  for(const [i,s] of l.switches.entries()) {
    if(s.kind==='shield')test(name+' / missed firewall '+i+' and clean retry',()=>{
      solve(id,{miss:i});
      solve(id,{assist:true});
    });
    if(s.kind==='shield'&&s.link!=null)test(name+' / shunt from paired console',()=>solve(id,{remote:true}));
  }
}

test('A virus pursues Daemon beyond the next relay before dealing damage',()=>{
  const {g,l,go,wait}=player(3);
  const [a,b]=l.switches;
  go(a.pos);
  wait(()=>l.keys[0].open,'door release');
  go(b.pos);
  wait(()=>g.end,'Daemon reaches the outlet during pursuit');
  assert.ok(!g.ready&&!g.pass(l.exit),'Outlet stays closed while infected');
  const virus=g.active;
  wait(()=>g.result==='virus','pursuit reaches the outlet');
  assert.ok(distance(virus.pos,g.d)<.5,'No remote kill at the previous relay');
});

test('Keyboard movement overrides tap navigation without a stale console flip',()=>{
  const {g,l,count,wait}=player(0);
  g.tap(l.switches[0].pos);
  g.tick(1/60);
  assert.ok(g.next&&g.auto);
  wait(()=>!g.next,'finish first tile','down');
  assert.equal(g.auto,null);
  assert.deepEqual(g.steps,[]);
  assert.equal(count('switch'),0);
  const next=g.j;
  for(let i=0;i<120;i++)g.tick(1/60);
  assert.deepEqual(g.j,next);
  assert.equal(count('switch'),0);
});

test('Walking into the outer wall leaves Josh inside the facility',()=>{
  const {g,go}=player(0);
  go([1,5]);
  for(let i=0;i<90;i++)g.tick(1/60,'left');
  assert.deepEqual(g.j,[1,5]);
  assert.equal(g.next,null);
});

test('A tap to collect a log does not auto-clear through the open exit',()=>{
  const {g,l,go,wait}=player(0);
  go(l.switches[0].pos);
  wait(()=>l.keys[0].open,'door release');
  go(l.switches[1].pos);
  wait(()=>g.ready,'outlet unlocked');
  go([18,3]);
  go(l.chip);
  assert.equal(g.chip,true);
  assert.equal(g.result,'');
  go(l.exit);
  assert.equal(g.result,'clear');
});

test('A virus spawns on Daemon departure, not on premature switch flips',()=>{
  const {g,l,go,wait,count}=player(3);
  const a=l.switches[0];
  go(a.pos);
  go(a.pos);
  assert.equal(count('alert'),0);
  wait(()=>g.node===0,'first junction');
  assert.equal(g.active,undefined);
  assert.equal(g.trip,null);
  go(a.pos);
  assert.equal(count('alert'),1);
  assert.deepEqual(g.target(),a.pos);
  go(a.pos);
  assert.equal(g.target(),null,'A shunted virus does not request another flip');
  wait(()=>g.purged===1,'firewall');
  assert.equal(count('alert'),1);
  assert.equal(g.result,'');
});

test('Campaign sweep across input modes, frame rates, shunt windows and key timing',()=>{
  const rates=[7,10,15,17,18,20,23,24,25,29.97,30,36,45,47.95,60,75,90,120,144,240];
  for(const hz of rates)for(const id of SECTORS.keys()) {
    for(const keyboard of [false,true])for(const assist of [false,true])for(const earlyRecall of [false,true]) {
      const options={hz,keyboard,assist,earlyRecall};
      try { solve(id,options) }
      catch(error) {
        error.message='Sector '+(id+1)+' '+JSON.stringify(options)+' — '+error.message;
        throw error;
      }
    }
  }
});
