// Saving Daemon • "After Hours" — original Web Audio score and foley.
const SOUND = (() => {
  let ac, master, music, effects, room, noise, brass, glass, bass;
  let musicOn = true, fxOn = true, scene = 'menu', hidden = false;
  let timer = null, part, step = 0, next = 0, seed = 12;
  const last = Object.create(null);
  const clampTime = { talk:.047, step:.16, select:.05, tick:.07, error:.17, alert:.22, slide:.14 };
  const bpm = { menu:78, play:92, danger:112, clear:82, win:82, pause:0 };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  function gain(out, value = 1) {
    const g = ac.createGain();
    g.gain.value = value;
    g.connect(out);
    return g;
  }
  function fade(bus, value, tau = .022) {
    bus.gain.setTargetAtTime(value, ac.currentTime, tau);
  }
  function filter(out, type, freq, q = .7) {
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    f.connect(out);
    return f;
  }
  function position(out, p) {
    if (!p || !ac.createStereoPanner) return out;
    const s = ac.createStereoPanner();
    s.pan.value = p;
    s.connect(out);
    return s;
  }
  function wave(harmonics) {
    const imag = new Float32Array([0, ...harmonics]);
    return ac.createPeriodicWave(new Float32Array(imag.length), imag);
  }
  function init() {
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -13;
    limiter.knee.value = 10;
    limiter.ratio.value = 4;
    limiter.attack.value = .005;
    limiter.release.value = .21;
    limiter.connect(ac.destination);
    master = gain(filter(limiter,'highpass',30), hidden ? 0 : .88);
    effects = gain(master, fxOn ? .86 : 0);
    music = gain(master, musicOn ? .78 : 0);
    const sr = ac.sampleRate;
    noise = ac.createBuffer(1, sr, sr);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < sr; i++) samples[i] = random()*2 - 1;
    // Diffuse stereo tail, with a few early reflections in the server hall.
    const ir = ac.createBuffer(2, Math.floor(sr * 1.55), sr);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = Math.floor(.024 * sr); i < d.length; i++) {
        d[i] = (random() - .5) * (1 - i / d.length) ** 3.8;
      }
      for (const dt of [.032,.051,.083,.108]) d[Math.floor((dt + random()*.01)*sr)] += 3;
    }
    const reverb = ac.createConvolver();
    reverb.buffer = ir;
    reverb.connect(gain(music,.32));
    room = filter(filter(reverb,'lowpass',3700),'highpass',220);
    brass = wave([1,.46,.24,.17,.1,.07,.058,.042,.03,.022,.018,.01]);
    glass = wave([1,.15,.067,0,.015]);
    bass = wave([1,.35,.23,.11,.07,.04]);
  }
  function osc(out, t, freq, shape, len, end) {
    const o = ac.createOscillator();
    if (typeof shape === 'string') o.type = shape;
    else o.setPeriodicWave(shape);
    o.frequency.setValueAtTime(freq,t);
    if (end) o.frequency.exponentialRampToValueAtTime(end,t + len * .78);
    o.connect(out);
    o.start(t);
    o.stop(t + len + .015);
  }
  function env(out,t,vol,len,a,pan) {
    const g = gain(position(out,pan),0);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(vol,t + a);
    g.gain.exponentialRampToValueAtTime(vol * .012,t + len * .93);
    g.gain.linearRampToValueAtTime(0,t + len);
    return g;
  }
  function tone(out,t,f,shape,v,len,a=.005,p=0,end=0) {
    osc(env(out,t,v,len,a,p),t,f,shape,len,end);
  }
  function dust(out,t,f,q,v,len,p=0,a=.002) {
    const n = ac.createBufferSource();
    n.buffer = noise;
    n.loop = true;
    n.connect(filter(env(out,t,v,len,a,p),'bandpass',f,q));
    n.start(t,random()*.65);
    n.stop(t + len + .01);
  }
  // Bass note + four upper voices. Two bars per chord, with common tones
  // carried across each change. The four-note call D–A–E–F returns at boot.
  const night = [
    [38,53,57,60,64], [34,53,57,62,64], [33,53,57,60,67], [36,52,55,60,62],
    [31,50,53,57,58], [34,53,57,60,62], [38,53,57,62,67], [33,52,55,60,62]
  ];
  const dawn = [
    [34,53,57,62,65], [36,52,55,60,64], [41,53,57,60,67], [33,52,57,60,64],
    [34,53,57,60,62], [31,50,53,58,62], [36,52,55,60,62], [41,53,57,60,65]
  ];
  const chase = [
    [38,50,57,62,65],[38,52,57,60,64],[34,53,57,62,64],[33,52,55,58,61]
  ];
  const call = [
    {0:74,6:69,12:76,20:77}, {8:76,16:74}, {}, {4:67,12:72,18:74,26:76},
    {0:70,12:69,20:67}, {}, {4:65,10:69,16:74,24:72}, {4:69,14:64}
  ];
  const answer = [
    {0:74,6:69,12:76,18:77,26:81}, {4:79,16:76}, {0:77}, {},
    {0:65,6:69,12:72,18:74,26:77}, {6:74,16:70}, {0:67,6:72,12:76}, {0:77}
  ];
  const arp = [1,2,3,2,4,0,3,2,1,0,2,3,4,3,0,2];
  function pad(t,ch,dur) {
    const bus = filter(part,'lowpass',530,.82);
    bus.frequency.setValueAtTime(530,t);
    bus.frequency.exponentialRampToValueAtTime(1270,t + dur * .36);
    bus.frequency.exponentialRampToValueAtTime(420,t + dur);
    for (let i=1;i<=4;i++) {
      const f = hz(ch[i]);
      for (const side of [-1,1]) {
        const g = gain(position(bus,side*.55),0);
        g.gain.setValueAtTime(0,t);
        g.gain.linearRampToValueAtTime(.020,t + dur*.24);
        g.gain.linearRampToValueAtTime(.014,t + dur*.82);
        g.gain.linearRampToValueAtTime(0,t + dur + 1.15);
        osc(g,t,f*(1 + side*(.002 + i*.0005)),brass,dur + 1.15);
      }
    }
  }
  function score(n,t,u) {
    const urgent = scene === 'danger', warm = scene === 'win' || scene === 'clear';
    const menu = scene === 'menu', bank = urgent ? chase : warm ? dawn : night;
    const i = n % 32, k = i % 16, b = Math.floor(n / 32) % bank.length;
    const ch = bank[b];
    if (!i) pad(t,ch,32*u);
    const lead = (warm ? answer : call)[b][i];
    if (lead && !urgent && (menu || warm || (b + Math.floor(n/256))%2 === 0)) {
      const f = hz(lead);
      tone(part,t,f,glass,.049,14*u,.042,-.12);
      tone(part,t+.022,f*.996,'sine',.026,15*u,.07,.23);
      tone(part,t+3*u,f,'sine',.014,9*u,.05,.57);
    }
    // A light sixteenth swing. The arpeggio thins out to leave space for dialogue.
    if (!(i%2) && (!menu || i%4===0 || i===14)) {
      const j = i/2, v = arp[urgent ? (j*3)%16 : j];
      if (v) {
        const f = hz(ch[v] + ((j===4 || j===12) ? 12 : 0));
        const p = Math.sin(j*2.2)*.48;
        tone(part,t,f,glass,urgent ? .057 : .033,(urgent?2.4:4)*u,.012,p);
        if (v>2) tone(part,t+3*u,f,'sine',.012,4*u,.018,-p);
      }
    }
    if (menu || warm) {
      if (!k) tone(part,t,hz(ch[0]),bass,.087,23*u,.12);
    } else {
      if (urgent ? k%2===0 : [0,3,6,10,12].includes(k)) {
        const f = hz(ch[0] + (k===6 || k===12 ? 12 : 0));
        tone(part,t,f,bass,k%4 ? .066 : .093,(urgent?2.1:4)*u,.012);
      }
      if (urgent ? k%4===0 : k===0 || k===10 || i===22) {
        tone(part,t,128,'sine',.15,.31,.003,0,42);
        dust(part,t,1100,1,.038,.044);
      }
      if (k===8 || (urgent && k===4)) {
        tone(part,t,203,'triangle',.049,.125,.004,0,112);
        dust(part,t,1780,.83,.049,.205,-.18);
        dust(part,t+.019,2900,.9,.022,.135,.22);
      }
      if (k%4===2 || (urgent && k%4===3)) {
        dust(part,t,6700,1.1,k%2 ? .011 : .019,k===14 ? .15 : .068,i<16 ? -.3 : .3);
      }
    }
  }
  function pump() {
    if (!part || ac.state === 'suspended' || ac.state === 'interrupted') return;
    const now = ac.currentTime, u = 15/bpm[scene];
    // Discard missed time after a stalled frame or backgrounded tab.
    next = Math.max(next,now+.008);
    while (next < now+.14) {
      score(step,next + (step%2 ? .065*u : 0),u);
      next += u;
      step++;
    }
  }
  function transport(reset) {
    if (!ac) return;
    if (timer !== null) clearInterval(timer);
    timer = null;
    if (part) {
      const old = part;
      fade(old,0,.061);
      setTimeout(()=>old.disconnect(),525);
      part = null;
    }
    if (reset) step = 0;
    if (hidden || !musicOn || !bpm[scene]) return;
    part = gain(music);
    part.connect(room);
    next = ac.currentTime + .025;
    pump();
    timer = setInterval(pump,55);
  }
  function start() {
    try {
      if (!ac) {
        const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Audio) return;
        ac = new Audio();
        hidden = !!globalThis.document?.hidden;
        init();
        globalThis.document?.addEventListener('visibilitychange',()=>{
          hidden = document.hidden;
          fade(master,hidden ? 0 : .88);
          transport(false);
          if (!hidden) start();
        });
        transport(true);
      }
      if (ac.state !== 'running') ac.resume().catch(()=>{});
    } catch (_) { ac = null; }
  }
  function mode(name) {
    if (typeof bpm[name] !== 'number' || scene === name) return;
    const wasPaused = scene === 'pause';
    scene = name;
    transport(!wasPaused && scene !== 'pause');
  }
  function set(m,s) {
    const changed = musicOn !== !!m;
    musicOn = !!m;
    fxOn = !!s;
    if (!ac) return;
    fade(music,musicOn ? .78 : 0);
    fade(effects,fxOn ? .86 : 0,.008);
    if (changed) transport(false);
  }
  let foot = 1;
  function fx(name) {
    if (!ac || !fxOn || hidden) return;
    const out = effects, t = ac.currentTime + .005;
    if (t - last[name] < (clampTime[name] || .025)) return;
    last[name] = t;
    function note(dt,n,v,len,p=0) {
      tone(out,t+dt,hz(n),glass,v,len,.006,p);
    }
    function latch(dt,p) {
      dust(out,t+dt,3000,1.2,.127,.06,p);
      tone(out,t+dt,380,'triangle',.12,.073,.002,p,131);
      dust(out,t+dt+.019,890,2,.114,.083,p);
    }
    switch (name) {
      case 'select': note(0,76,.075,.095); note(.038,81,.043,.092); break;
      case 'confirm': note(0,69,.10,.21); note(.077,76,.10,.27); note(.155,81,.07,.4); break;
      case 'talk': tone(out,t,360+random()*99,'triangle',.049,.055,.003,0,292); break;
      case 'step':
        foot *= -1;
        dust(out,t,520+random()*180,1,.102,.105,foot*.18);
        dust(out,t+.02,3300,1.4,.028,.089,foot*.18);
        tone(out,t,117+random()*25,'sine',.072,.135,.004,foot*.18,66);
        break;
      case 'switch':
        latch(0,-.19); latch(.078,.2);
        note(.084,74,.098,.187); note(.121,86,.047,.16);
        break;
      case 'power':
        latch(0,0);
        tone(out,t+.065,39,bass,.161,1.31,.216,0,147);
        dust(out,t+.03,1020,.8,.087,1,.18,.27);
        [50,57,62,69,74].forEach((n,i)=>note(.22+i*.075,n,.085,.79,i*.16-.32));
        break;
      case 'slide':
        tone(out,t,220,glass,.067,.71,.082,-.25,660);
        tone(out,t+.052,330,'sine',.049,.58,.079,.25,990);
        dust(out,t,2800,.85,.026,.52,0,.114);
        break;
      case 'arrive': note(0,81,.102,.36,-.17); note(.078,86,.079,.49,.17); break;
      case 'unlock':
        latch(0,-.21);
        dust(out,t+.058,800,.88,.16,.68,.24,.115);
        tone(out,t+.06,88,bass,.139,.55,.076,0,52);
        latch(.44,.18); note(.115,69,.081,.23); note(.22,74,.087,.45);
        break;
      case 'exit':
        [62,69,76,77,81].forEach((n,i)=>note(i*.119,n,.112,1.13,i*.16-.32));
        tone(out,t,73.42,bass,.13,1.66,.082);
        break;
      case 'alert':
        for (const dt of [0,.26]) tone(out,t+dt,398,bass,.098,.235,.032,0,525);
        break;
      case 'purge':
        dust(out,t,2430,.82,.24,.63);
        tone(out,t,243,bass,.185,.57,.004,0,38);
        [74,81,86].forEach((n,i)=>note(.16+i*.064,n,.092,.67));
        break;
      case 'die':
        dust(out,t,950,.91,.26,.82);
        [220,233,110].forEach((f,i)=>tone(out,t+.093*i,f,brass,.117,1.3,.018,i*.35-.35,37));
        break;
      case 'error': tone(out,t,155,bass,.11,.126); tone(out,t+.113,116,bass,.098,.203); break;
      case 'tick': dust(out,t,4100,1,.048,.044); note(0,86,.045,.062); break;
    }
  }
  return {start,mode,set,fx};
})();
