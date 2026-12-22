// Interactive process example ("today" next to "improved"), used on / and /en/.
// Runs entirely in the browser. three.js (MIT, self-hosted) loads only after a click.
(function () {
'use strict';
const root = document.querySelector('[data-process-demo]');
if (!root) return;
const de = document.documentElement.lang !== 'en';
const $ = id => root.querySelector('[data-pd="' + id + '"]');
const THREE_URL = '/assets/vendor/three-0.160.0.min.js';

/* ---------- texts: [German, English] ---------- */
const t = (g, e) => de ? g : e;
const num = (n, d = 0) => n.toLocaleString(de ? 'de-DE' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
const TX = {
  today: t('Heute', 'Today'), better: t('Verbessert', 'Improved'),
  waiting: n => n + t(n === 1 ? ' wartet' : ' warten', ' waiting'), clear: t('frei', 'clear'), boss: n => n + t(n === 1 ? ' liegt beim Chef' : ' liegen beim Chef', ' with the boss'),
  pass: t('meist nicht nötig', 'most jobs pass by'), upkeep: t('Preise werden gepflegt', 'prices being updated'),
  jobs: n => t(n === 1 ? '1 Auftrag offen' : n + ' Aufträge offen', n === 1 ? '1 job open' : n + ' jobs open'),
  play: t('Weiter', 'Play'), pause: t('Pause', 'Pause'), behind: t('wächst weiter', 'keeps growing'),
  over: t('über 40', 'over 40'), week: t('Woche', 'Week'),
  days: t(['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'], ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']),
  hint: t('Jedes Blatt ist ein fertiger Auftrag ohne Rechnung. Ein Arbeitstag dauert hier vier Sekunden. Tippen Sie auf eine Station, um zu sehen, was dort passiert.',
          'Each sheet is a finished job without an invoice. A working day takes four seconds here. Select a station to see what happens there.'),
  fail: t('Die 3D-Ansicht lässt sich in diesem Browser nicht starten. Die Zahlen darunter funktionieren trotzdem.',
          'The 3D view cannot start in this browser. The figures below still work.'),
  view: t('3D-Ansicht. Mit den Pfeiltasten drehen.', '3D view. Turn it with the arrow keys.')
};
const lead = j => {
  if (j.over) return TX.behind;
  if (Math.abs(j.lead - 1) < .1) return t('1 Arbeitstag', '1 working day');
  if (j.lead < .9) { const h = Math.max(1, Math.round(j.lead * 8)); return h + t(h === 1 ? ' Stunde' : ' Stunden', h === 1 ? ' hour' : ' hours'); }
  return num(j.lead, 1) + t(' Arbeitstage', ' working days');
};

/* ---------- the invented example. min = office minutes per job ----------
   who: hold = waits for hand-in, office = clerk, boss = fixed hours, auto = by itself
   rare = only jobs with a part that is not on the price list, big = only invoices over 2,000 euros */
const DAY = 480, office = 300, upkeep = 60, unusual = 20;
const workdays = [0, 1, 2, 3, 4];
const ver = {
  today: [
    { k: 'van', who: 'hold', rel: 'week', n: t('Papierzettel', 'Paper job sheet'), d: t('Die Monteure füllen einen Zettel aus. Er fährt im Auto mit, bis freitags alles ins Büro kommt.', 'Fitters fill in a sheet. It rides along in the van until everything reaches the office on Friday.') },
    { k: 'desk', who: 'office', min: 12, n: t('In Excel abtippen', 'Type into Excel'), d: t('Das Büro überträgt die Handschrift in eine Tabelle. Dieselben Angaben werden zum zweiten Mal geschrieben.', 'The office copies the handwriting into a spreadsheet. The same details are written a second time.') },
    { k: 'shelf', who: 'office', min: 8, n: t('Preise suchen', 'Look up prices'), d: t('Für jeden Auftrag werden die Preise neu im Ordner nachgeschlagen, auch bei Teilen, die ständig vorkommen.', 'Prices are looked up in a folder for every job, even for parts that come up all the time.') },
    { k: 'boss', who: 'boss', min: 3, days: [1, 3], from: 300, to: 420, n: t('Chef unterschreibt', 'Boss signs off'), d: t('Jede Rechnung wartet auf eine Unterschrift, dienstags und donnerstags am Nachmittag.', 'Every invoice waits for a signature, on Tuesday and Thursday afternoons.') },
    { k: 'post', who: 'office', min: 10, err: .12, back: 2, n: t('Rechnung schreiben', 'Write and post'), d: t('Die Rechnung wird geschrieben, gedruckt und verschickt. Etwa jede achte geht zurück, weil etwas fehlt.', 'The invoice is written, printed and posted. About one in eight goes back because something is missing.') }
  ],
  cut: [
    { k: 'van', who: 'hold', rel: 'day', n: t('Zettel als Foto', 'Photo of the sheet'), d: t('Derselbe Zettel, aber jeden Abend als Foto ans Büro. Das kostet nichts, und niemand wartet mehr auf Freitag.', 'The same sheet, but sent to the office as a photo every evening. It costs nothing and nobody waits for Friday.') },
    { k: 'desk', who: 'office', min: 13, n: t('Einmal eintippen', 'Type in once'), d: t('Die Angaben kommen direkt in eine Rechnungsvorlage.', 'The details go straight into an invoice template.') },
    { k: 'list', who: 'office', min: 8, rare: 1, n: t('Preise hinterlegt', 'Prices built in'), d: t('Gängige Teile stehen mit Preis in der Vorlage. Nur seltene Teile werden noch nachgeschlagen. Die Liste braucht rund eine Stunde Pflege pro Woche.', 'Common parts are in the template with their prices. Only unusual parts are looked up. The list needs about an hour of upkeep a week.') },
    { k: 'boss', who: 'boss', min: 3, days: workdays, from: 300, to: 360, big: 1, n: t('Chef ab 2.000 €', 'Boss above €2,000'), d: t('Nur große Rechnungen brauchen eine Unterschrift, und die gibt es täglich.', 'Only large invoices need a signature, and that happens every day.') },
    { k: 'post', who: 'office', min: 8, err: .05, back: 1, n: t('Rechnung mailen', 'Email invoice'), d: t('Das Büro prüft die Rechnung und schickt sie per E-Mail.', 'The office checks the invoice and sends it by email.') }
  ],
  auto: [
    { k: 'phone', who: 'hold', rel: 'now', n: t('Formular am Handy', 'Form on the phone'), d: t('Die Monteure tippen Stunden und Teile direkt vor Ort ein. Pflichtfelder sorgen dafür, dass nichts fehlt.', 'Fitters enter hours and parts on site. Required fields make sure nothing is missing.') },
    { k: 'flow', who: 'auto', min: 2, n: t('Entwurf entsteht', 'Draft is created'), d: t('Die Automatisierung ergänzt Kunde, Preise und Steuer und legt den Rechnungsentwurf an.', 'The automation adds customer, prices and tax and drafts the invoice.') },
    { k: 'list', who: 'office', min: 8, rare: 1, n: t('Preise hinterlegt', 'Prices built in'), d: t('Die Preise kommen aus der Liste. Nur seltene Teile schlägt das Büro noch nach. Die Liste braucht rund eine Stunde Pflege pro Woche.', 'Prices come from the list. The office only looks up unusual parts. The list needs about an hour of upkeep a week.') },
    { k: 'boss', who: 'boss', min: 3, days: workdays, from: 300, to: 360, big: 1, n: t('Chef ab 2.000 €', 'Boss above €2,000'), d: t('Große Rechnungen gibt der Chef einmal am Tag frei.', 'The boss approves large invoices once a day.') },
    { k: 'desk', who: 'office', min: 2, err: .02, back: 1, n: t('Prüfen und senden', 'Check and send'), d: t('Ein Mensch prüft jeden Entwurf und gibt ihn frei. Ihr Team behält das letzte Wort.', 'A person checks every draft and approves it. Your team has the final say.') }
  ]
};

/* ---------- simulation: both versions receive exactly the same jobs ---------- */
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const world=(names,rate)=>({t:0,rate,r:rng(7),r2:rng(11),na:20,id:0,lanes:names.map(v=>({v,st:ver[v],q:[[],[],[],[],[]],at:null,task:0,busy:0,bt:0,bossIn:false,out:[],hist:[]}))});
const count=l=>l.q.reduce((a,q)=>a+q.length,0);
function on(l,s,it,t){ // move a job to the next step that applies to it
  l.q[s].splice(l.q[s].indexOf(it),1);const st=l.st[s];
  if(st.err&&!it.redo&&it.e<st.err){it.redo=true;it.s=st.back;it.in=t;it.tr.push(st.back);l.q[st.back].push(it);return}
  for(let n=s+1;n<5;n++){const x=l.st[n];if(x&&(!x.big||it.big)&&(!x.rare||it.rare)){it.s=n;it.in=t;it.tr.push(n);l.q[n].push(it);return}}
  it.s=5;it.tr.push(5);it.done=t;l.out.push(it);
}
function step(w,dt){
  w.t+=dt;const t=w.t,m=t%DAY,d=Math.floor(t/DAY),wd=d%5;
  while(w.na<=t){const id=w.id++,big=w.r()<.15,e=w.r(),rare=w.r2()*100<unusual;for(const l of w.lanes)l.q[0].push({id,big,rare,e,born:w.na,in:w.na,s:0,tr:[0]});w.na+=DAY/w.rate*(.5+w.r())}
  for(const l of w.lanes){
    const s0=l.st[0];if(s0.rel==='now'||(m>=450&&(s0.rel==='day'||wd===4)))for(const it of[...l.q[0]])on(l,0,it,t);
    l.st.forEach((s,i)=>{if(s?.who==='auto')for(const it of[...l.q[i]])if(t-it.in>=s.min)on(l,i,it,t)});
    const bi=l.st.findIndex(s=>s?.who==='boss');l.bossIn=false;
    if(bi>=0){const s=l.st[bi];if(s.days.includes(wd)&&m>=s.from&&m<s.to){l.bossIn=true;l.bt+=dt;while(l.q[bi].length&&l.bt>=s.min){l.bt-=s.min;on(l,bi,l.q[bi][0],t)}if(!l.q[bi].length)l.bt=0}}
    l.keep=l.v!=='today'&&wd===0&&m<upkeep;let b=m<office&&!l.keep?dt:0; // Monday morning goes to the price list
    while(b>1e-6){
      if(l.at==null||!l.q[l.at].length){l.at=null;for(let i=4;i>0;i--)if(l.st[i]?.who==='office'&&l.q[i].length){l.at=i;break}if(l.at==null)break;l.task=l.st[l.at].min}
      const u=Math.min(b,l.task);l.task-=u;b-=u;l.busy+=u;
      if(l.task<=1e-6){const i=l.at;on(l,i,l.q[i][0],t);l.task=l.st[i].min}
    }
    if(Math.floor((t-dt)/DAY)!==d){l.hist.push(count(l));if(l.hist.length>400)l.hist.shift()}
  }
}
const cost=x=>x?.who==='office'?x.min*(x.rare?unusual/100:1):0;
const perJob=v=>{const s=ver[v],e=s[4],sum=a=>a.reduce((t,x)=>t+cost(x),0);return sum(s)+e.err*sum(s.slice(e.back))};
const spare=v=>office-(v==='today'?0:upkeep/5); // clerk minutes a day left for invoices
const judge=(v,rate)=>{ // a typical stretch: 100 days, the last 60 measured
  const w=world([v],rate),l=w.lanes[0],mp=perJob(v),av=spare(v);
  while(w.t<100*DAY)step(w,4);
  const o=l.out.filter(i=>i.done>40*DAY);
  return{lead:o.reduce((a,i)=>a+(i.done-i.born)/DAY,0)/o.length,mp:mp+(office-av)/rate,cap:av/mp,over:rate*mp>av*.995};
};

/* ---------- page ---------- */
const stage = $('stage'), labels = $('labels');
const CA = '#d9825b', CB = '#5cc2a0';
let vb = 'auto', rate = 8, W, sel = null, playing = true, // nothing moves before the visitor starts it
    fast = false, started = false, rebuild = null;
function restart() {
  W = world(['today', vb], Math.min(8, rate)); while (W.t < 62 * DAY + 120) step(W, 4);
  W.rate = rate; W.lanes.forEach(l => l.out = []); sel = null; if (rebuild) rebuild();
}
function figures() {
  const a = judge('today', rate), b = judge(vb, rate), cap = c => c > 40 ? TX.over : num(Math.floor(c));
  [['lead', lead], ['min', j => num(j.mp)], ['cap', j => cap(j.cap)]].forEach(([k, f]) => { $(k + 'A').textContent = f(a); $(k + 'B').textContent = f(b); });
  $('rateOut').textContent = rate;
  root.querySelectorAll('[data-version]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.version === vb)));
}
function info() {
  const x = sel && W.lanes[sel[0]].st[sel[1]], p = $('info'); p.textContent = '';
  if (x) { const b = document.createElement('strong'); b.textContent = (sel[0] ? TX.better : TX.today) + ', ' + x.n + ': '; p.append(b, x.d); } else p.textContent = TX.hint;
  labels.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(!!sel && b.dataset.k === sel.join())));
}
const dayTxt = () => { const d = Math.floor(W.t / DAY); $('day').textContent = TX.week + ' ' + (Math.floor(d / 5) + 1) + ', ' + TX.days[d % 5]; };
const playTxt = () => { $('play').textContent = playing ? TX.pause : TX.play; };
function start() {
  if (started) return; started = true; root.classList.add('pd-loading');
  const s = document.createElement('script'); s.src = THREE_URL;
  const fail = () => { root.classList.remove('pd-loading'); root.classList.add('pd-failed'); $('info').textContent = TX.fail; };
  s.onload = () => { try { restart(); show(); info(); playTxt(); root.classList.remove('pd-loading'); root.classList.add('pd-on'); } catch (e) { fail(); } };
  s.onerror = fail; document.head.append(s);
}
$('start').addEventListener('click', start);
root.querySelectorAll('[data-version]').forEach(b => b.addEventListener('click', () => { vb = b.dataset.version; figures(); if (W) { restart(); info(); } start(); }));
$('rate').addEventListener('input', e => { rate = +e.target.value; if (W) W.rate = rate; figures(); start(); });
$('play').addEventListener('click', () => { playing = !playing; playTxt(); });

/* ---------- 3D ---------- */
function show() {
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,4,90),cv=R.domElement;
stage.prepend(cv);R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;cv.tabIndex=0;cv.setAttribute('aria-label',TX.view);
scene.add(new T.HemisphereLight(0xf1f7ef,0x1d3a30,1.75));
const sun=new T.DirectionalLight(0xfff3dc,2.6);sun.position.set(-8,17,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:45});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;scene.add(sun);
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o}),add=(g,geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d).translate(0,h/2,0),cyl=(r,h,n=20,r2=r)=>new T.CylinderGeometry(r2,r,h,n).translate(0,h/2,0);
const white=M(0xf6f4ec),dark=M(0x23423a),wood=M(0xc9935a),blue=M(0x3f8f78,{roughness:.4}),glass=M(0xd5f5e8,{emissive:0x8fdcc0,emissiveIntensity:.5}),yel=M(0xf7dc55),red=M(0xd9825b),grey=M(0x9db3a9);
const tall=()=>stage.clientWidth<900, SX=[-7.4,-3.7,0,3.7,7.4], TOP=.3;
/* props stand at the back of each station and face the viewer */
const spin=[];
const prop={
 van(g){add(g,box(1.5,.75,.8),white,-.15,.2,0);add(g,box(.5,.5,.78),white,.8,.2,0);add(g,box(.3,.3,.8),glass,.72,.62,0);add(g,box(1.5,.12,.82),red,-.15,.45,0);for(const x of[-.55,.65])for(const z of[-.38,.38]){const m=add(g,new T.CylinderGeometry(.19,.19,.12,16),dark,x,.19,z);m.rotation.x=Math.PI/2}},
 desk(g){add(g,box(1.7,.08,.8),wood,0,.62,0);for(const x of[-.75,.75])add(g,box(.08,.62,.7),wood,x,0,0);add(g,box(.8,.5,.06),dark,.1,.8,-.15);add(g,box(.7,.4,.02),glass,.1,.85,-.11);add(g,box(.1,.12,.1),dark,.1,.7,-.15);add(g,box(.55,.03,.2),white,.1,.7,.18)},
 shelf(g){add(g,box(1.7,1.7,.1),wood,0,0,-.25);for(const x of[-.85,.85])add(g,box(.08,1.7,.5),wood,x,0,0);for(const y of[0,.55,1.1,1.65])add(g,box(1.7,.06,.5),wood,0,y,0);const c=[red,blue,white,yel,grey];for(let r=0;r<3;r++)for(let i=0;i<8;i++)add(g,box(.14,.38+(i*7%3)*.03,.34),c[(i*3+r)%5],-.68+i*.19,.06+r*.55,.02)},
 boss(g){add(g,box(1.8,.1,.8),M(0x7a4a2c),0,.66,0);add(g,box(1.6,.6,.08),M(0x7a4a2c),0,.05,.25);add(g,box(.6,.9,.1),dark,0,.55,-.72);add(g,box(.42,.03,.3),white,.35,.76,.05);const p=add(g,cyl(.02,.36,6),yel,.6,.78,.05);p.rotation.z=-.5},
 post(g){add(g,box(1.1,.6,.7),grey,-.35,.55,0);add(g,box(1,.55,.6),dark,-.35,0,0);const s=add(g,box(.6,.02,.5),white,-.35,1.13,-.2);s.rotation.x=.8;add(g,box(.5,.95,.45),yel,.65,.25,0);add(g,cyl(.06,.25,8),dark,.65,0,0);add(g,box(.34,.05,.02),dark,.65,.95,.23)},
 phone(g){const p=new T.Group();p.position.y=.05;p.rotation.x=-.12;g.add(p);add(p,box(.95,1.75,.12),dark);add(p,box(.83,1.5,.02),glass,0,.12,.06);for(let i=0;i<4;i++)add(p,box(.6,.14,.02),white,0,1.28-i*.27,.08);add(p,box(.6,.18,.02),yel,0,.22,.08)},
 flow(g){add(g,cyl(.75,.18,32),dark);const r=add(g,new T.TorusGeometry(.62,.07,12,40),yel,0,1,0);const q=add(g,new T.TorusGeometry(.42,.05,12,40),glass,0,1,0);add(g,new T.IcosahedronGeometry(.24,1),M(0xffffff,{emissive:0xf7dc55,emissiveIntensity:.6}),0,1,0);add(g,cyl(.08,.3,10),dark,0,.15,0);spin.push([r,q])},
 list(g){add(g,cyl(.1,.75,12),dark,0,0,0);add(g,cyl(.4,.06,24),dark);const b=add(g,box(1.15,.07,.8),wood,0,.78,0);b.rotation.x=.5;for(const x of[-.27,.27]){const m=add(g,box(.5,.03,.62),white,x,.85,.02);m.rotation.x=.5;for(let i=0;i<4;i++){const q=add(g,box(.36,.02,.05),i%2?blue:grey,x,1.02-i*.07,-.17+i*.13);q.rotation.x=.5}}add(g,new T.CylinderGeometry(.13,.13,.04,20).rotateX(1.1),yel,.62,1.0,.1)}};
const person=(c)=>{const g=new T.Group();add(g,new T.CapsuleGeometry(.2,.5,6,14),M(c),0,.48,0);add(g,new T.SphereGeometry(.18,18,14),M(0xf2c9a0),0,1.12,0);add(g,new T.SphereGeometry(.19,18,10,0,Math.PI*2,0,1.3),dark,0,1.15,-.02);return g};
/* lanes */
const paperG=new T.BoxGeometry(.62,.045,.46),o3=new T.Object3D(),q3=V(0,0,0);
const lanes=[];let boot=false;
function build(){
  for(const l of lanes)scene.remove(l.g);lanes.length=0;spin.length=0;
  W.lanes.forEach((w,li)=>{
    const g=new T.Group(),c=new T.Color(li?CB:CA);scene.add(g);
    const slab=add(g,new T.BoxGeometry(19.6,.3,4.3).translate(0,.15,0),M(c.clone().multiplyScalar(.42)));slab.castShadow=false;add(g,box(19.6,.02,.9),M(c.clone().multiplyScalar(.75)),0,TOP,.85).castShadow=false;
    const chev=new T.Shape();chev.moveTo(-.16,-.22);chev.lineTo(.12,0);chev.lineTo(-.16,.22);chev.lineTo(-.02,.22);chev.lineTo(.26,0);chev.lineTo(-.02,-.22);const cg=new T.ShapeGeometry(chev).rotateX(-Math.PI/2),cm=new T.MeshBasicMaterial({color:c.clone().lerp(new T.Color(0xffffff),.35)});
    for(const x of[-5.4,-1.7,2,5.7]){const m=new T.Mesh(cg,cm);m.position.set(x,TOP+.03,.85);g.add(m)}
    const L={g,w,props:[],vis:new Map(),li};
    w.st.forEach((s,i)=>{const p=new T.Group();p.position.set(SX[i],TOP,-1.05);g.add(p);prop[s.k](p);L.props.push(p)});
    L.clerk=person(0xf7dc55);g.add(L.clerk);L.cx=SX[4];L.boss=person(0xffffff);const bi=w.st.findIndex(s=>s?.who==='boss');L.boss.position.set(SX[bi],TOP+.12,-1.55);g.add(L.boss);
    L.mesh=new T.InstancedMesh(paperG,M(0xffffff,{roughness:.6,emissive:0xffffff,emissiveIntensity:.08}),900);L.mesh.castShadow=true;L.mesh.receiveShadow=true;L.mesh.frustumCulled=false;g.add(L.mesh);lanes.push(L)});
  tags0();lay();
}
function lay(){const t=tall();lanes.forEach((l,i)=>{l.g.position.z=(i?1:-1)*(t?-2.75:3.1);l.props.forEach(p=>p.rotation.y=t?Math.PI/2:0)})} // on phones the lanes run away from the viewer
/* sheets glide to wherever the simulation has put their job */
const spot=(s,i,out)=>{const c=Math.floor(i/26),k=i%26;return out.set(SX[s]-.55+(c%2)*.72+(k*7%5-2)*.012,TOP+.05+k*.047+(c>=6?1.24:0),.98-Math.floor(c%6/2)*.52+(k*3%5-2)*.012)};
function sheets(L,dt){
  const w=L.w,pace=fast?2.5:1,k=1-Math.exp(-dt*8*pace);let n=0;
  const put=(v,tx)=>{if(n>=900)return;const d=v.p.distanceTo(tx);v.p.lerp(tx,k);o3.position.copy(v.p);o3.position.y+=Math.min(.9,d*.22);o3.rotation.set(0,v.r,0);o3.updateMatrix();L.mesh.setMatrixAt(n++,o3.matrix)};
  const get=it=>{let v=L.vis.get(it.id);if(!v)L.vis.set(it.id,v={p:V(-10.6,TOP+.1,.85),r:(it.id*37%11-5)*.02,i:boot?it.tr.length-1:0,h:0});return v};
  const visit=(it,v)=>{ // true while the sheet is still catching up with stations the job has already passed
    if(v.i>=it.tr.length-1)return false;const s=it.tr[v.i],hand=w.st[s].who==='office';
    q3.set(SX[s]+(hand?.42:-.2),TOP+(hand?.85:.1),hand?-.2:.85);if(v.p.distanceTo(q3)<.4)v.h+=dt*pace;put(v,q3);if(v.h>(hand?.45:.12)){v.h=0;v.i++}return true};
  w.q.forEach((q,s)=>q.forEach((it,i)=>{const v=get(it);if(!visit(it,v))put(v,spot(s,i,q3))}));
  for(const it of[...w.out]){const v=get(it);if(visit(it,v))continue;v.o=(v.o||0)+dt*pace;put(v,q3.set(11.5,TOP+1.4,.85));if(v.o>.7){L.vis.delete(it.id);w.out.splice(w.out.indexOf(it),1)}}
  L.mesh.count=n;L.mesh.instanceMatrix.needsUpdate=true;
}
/* labels */
let lab=[];
function tags0(){labels.textContent='';lab=[];
  lanes.forEach((L,li)=>{L.w.st.forEach((s,i)=>{const e=document.createElement('button'),b=document.createElement('b'),t=document.createElement('span');e.type='button';b.textContent=s.n;e.append(b,t);e.dataset.k=[li,i].join();e.setAttribute('aria-pressed','false');e.style.borderLeft='4px solid '+(li?CB:CA);e.onclick=()=>{sel=sel&&sel.join()===e.dataset.k?null:[li,i];info()};labels.append(e);lab.push({L,i,s,e,t})});
    const e=document.createElement('div');e.className='pd-lane';const b=document.createElement('strong');b.textContent=li?TX.better:TX.today;b.style.color=li?'#8fdcc0':'#f0a98a';const t=document.createElement('span');e.append(b,t);labels.append(e);lab.push({L,i:-1,e,t})})}
const pr=V(0,0,0);let SW=1,SH=1;
function tags(){const t=tall();
  for(const l of lab){const z=l.L.g.position.z;let txt;
    if(l.i<0){txt=TX.jobs(count(l.L.w));t?pr.set(-11.2,.5,z):pr.set(-9.8,TOP,z-2.15)}
    else{const n=l.L.w.q[l.i].length;txt=l.s.rare&&l.L.w.keep?TX.upkeep:l.s.rare&&!n?TX.pass:l.s.who==='boss'&&!l.L.w.bossIn&&n?TX.boss(n):n?TX.waiting(n):TX.clear;l.e.classList.toggle('pd-hot',n>=12);t?pr.set(SX[l.i]+1.25,TOP,z):pr.set(SX[l.i],TOP,z+2.2)}
    if(l.t.textContent!==txt){l.t.textContent=txt;l.w=0}
    if(!l.w){l.w=l.e.offsetWidth;l.h=l.e.offsetHeight}
    pr.project(cam);
    l.x=Math.max(4,Math.min(SW-l.w-4,(pr.x+1)/2*SW-(l.i<0&&!t?l.w+8:l.w/2)));
    l.y=Math.max(4,Math.min(SH-l.h-4,(1-pr.y)/2*SH-(l.i<0?l.h-(t?0:14):l.h/2)))}
  if(!t)for(const L of lanes){const row=lab.filter(l=>l.L===L&&l.i>=0);
    for(let n=0;n<4;n++)for(let i=1;i<row.length;i++){const a=row[i-1],b=row[i],o=a.x+a.w+6-b.x;if(o>0){a.x=Math.max(4,a.x-o/2);b.x=Math.min(SW-b.w-4,b.x+o/2)}}}
  for(const l of lab)l.e.style.transform=`translate(${Math.round(l.x)}px,${Math.round(l.y)}px)`}
/* camera */
let az=0,el=.72,wasTall=null;
function size(){SW=stage.clientWidth;SH=stage.clientHeight;R.setSize(SW,SH,false);cam.aspect=SW/SH;cam.updateProjectionMatrix();const t=tall();if(t!==wasTall){wasTall=t;az=t?Math.PI/2:0;el=t?1.02:.78;if(lanes.length){tags0();lay()}}lab.forEach(l=>l.w=0);if(lanes.length)frame(performance.now(),true)}
function aim(){const t=tall(),v=Math.tan(cam.fov*Math.PI/360),d=(t?Math.max(11.6/(2*v*cam.aspect)+3,19.5/(2*v)):Math.max(21.5/(2*v*cam.aspect)+3.5,11/(2*v))),a=az;
  cam.position.set(Math.sin(a)*Math.cos(el)*d+(t?-.6:0),Math.sin(el)*d,Math.cos(a)*Math.cos(el)*d);cam.lookAt(t?-.6:0,.2,t?0:.4)}
const rs=new ResizeObserver(size);rs.observe(stage);
let drag=null;const cl=()=>el=Math.max(.2,Math.min(1.45,el));
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag)return;az-=(e.clientX-drag[0])*.006;el+=(e.clientY-drag[1])*.005;cl();drag=[e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=()=>drag=null;
cv.onkeydown=e=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(k){e.preventDefault();az+=k[0];el+=k[1];cl()}};
/* loop: one working day lasts four seconds */
let last=0,seen=true,carry=0,lastDay=-1;const io=new IntersectionObserver(e=>seen=e[0].isIntersecting);io.observe(stage);
rebuild=()=>{build();boot=true;lanes.forEach(L=>{for(let i=0;i<60;i++)sheets(L,.1)});boot=false;lastDay=-1;frame(performance.now(),true)};
let quality=2,slow=0,count60=0;
function adapt(ms){ // looks at 45 frames at a time
  slow+=ms;if(++count60<45)return;const avg=slow/count60;slow=count60=0;
  if(avg<34||!quality)return;quality--;
  if(quality===1){R.setPixelRatio(1);R.setSize(SW,SH,false)}else R.shadowMap.autoUpdate=false;
}
function frame(now,force){
  const dt=force?.016:Math.min(.05,(now-last)/1000);if(!force&&seen&&last&&now-last<500)adapt(now-last);last=now;if(!seen&&!force)return;
  if(!quality&&count60%3===0)R.shadowMap.needsUpdate=true;
  if(playing){carry+=dt*DAY/4*(fast?3:1);while(carry>=2){step(W,2);carry-=2}}
  const d=Math.floor(W.t/DAY);if(d!==lastDay){lastDay=d;dayTxt()}
  for(const L of lanes){sheets(L,dt);const a=L.w.at,x=(L.w.keep?SX[2]:a==null?SX[4]:SX[a])+.95;const dx=x-L.cx;L.cx+=dx*(1-Math.exp(-dt*6));L.clerk.position.set(L.cx,TOP+Math.abs(Math.sin(now/90))*Math.min(.12,Math.abs(dx)*.1)+(a!=null&&playing?Math.abs(Math.sin(now/160))*.035:0),-.35);
    L.clerk.rotation.y=(tall()?Math.PI/2:0)+Math.max(-1.2,Math.min(1.2,dx));L.boss.visible=L.w.bossIn;L.boss.rotation.y=tall()?Math.PI/2:0}
  for(const[r,q]of spin){r.rotation.y=now/900;r.rotation.x=now/1500;q.rotation.y=-now/700;q.rotation.x=1+now/1300}
  aim();cam.updateMatrixWorld();tags();R.render(scene,cam);
}
root.pdFrame=(n,days=0)=>{R.setAnimationLoop(null);for(let i=0;i<days*120;i++)step(W,4);frame(n,true)}; // for tests: draw one frame
size();rebuild();
R.setAnimationLoop(frame);
}
})();
