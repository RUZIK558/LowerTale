'use strict';
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
(async()=>{
const br=await chromium.launch({headless:true,executablePath:'/usr/local/bin/chromium',args:['--no-sandbox']});
const page=await br.newPage({viewport:{width:1280,height:720}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>false});document.hasFocus=()=>true});
await page.goto('file://'+path.resolve('app/index.html'));
const out=await page.evaluate(()=>{
  const ok=(x,m)=>{if(!x)throw Error(m)};
  const base=c=>{resetTransient();S=fresh();S.maxChapter=29;S.intros[c]=true;mode='world';$('title').classList.add('hidden');$('game').classList.remove('hidden');enterRoom(c,0);dialogue=null;$('dialogue').classList.add('hidden');closeModal()};
  const R={};

  // API present
  ok(typeof soulPool52==='function'&&typeof banter52==='function'&&typeof flee52==='function'&&typeof deepTalk52==='function'&&typeof shoot52==='function'&&typeof block52==='function','souls52 API missing');
  ok(soulPool52(0).length===3&&soulPool52(11).length===5&&soulPool52(27).length===6,'soul pools wrong: '+JSON.stringify([soulPool52(0),soulPool52(11),soulPool52(27)]));

  // boss battle: banter + steel greeting
  base(0);startBattle(0);let b=battle;ok(b,'battle did not start');
  beginDodge();ok(typeof b.banter==='string'&&b.banter.includes('КЛЮЧНИК'),'banter missing: '+b.banter);
  S.kills=5;beginDodge();ok(b.banter===BANTER52[0].steel[Math.min(2,Math.max(0,b.turn-1))],'steel banter not used');
  S.kills=0;

  // GREEN soul: arrows spawn, block destroys them, soul pinned to center
  base(11);startBattle(11);b=battle;beginDodge();b.soulType43='green';b.gravity=false;b.mirror=false;b.phase='dodge';b.spawn=1;spawnPattern();
  ok(b.bullets.some(p=>p.color==='arrow'),'no arrow spawned in green mode');
  let ar=b.bullets.find(p=>p.color==='arrow');b.bullets=[ar];ar.x=b.box.x+b.box.w/2-30;ar.y=b.box.y+b.box.h/2;ar.vx=ar.vy=0;ar.dir52='left';
  b.focus=50;const f0=b.focus;b.inv=10;keys={ArrowRight:true};updateBattle(.05);
  ok(Math.abs(b.soul.x-(b.box.x+b.box.w/2))<1&&Math.abs(b.soul.y-(b.box.y+b.box.h/2))<1,'green soul not pinned');
  battleKey({code:'ArrowLeft'});ok(ar.dead&&b.focus>f0,'arrow block failed');
  drawBattle(1000);

  // YELLOW soul: shots fly, destroy bullets, damage boss at top
  base(14);startBattle(14);b=battle;beginDodge();b.soulType43='yellow';b.gravity=false;b.mirror=false;b.phase='dodge';b.inv=10;b.spawn=1000;b.bullets=[];
  battleKey({code:'KeyX'});ok(b.shots52.length===1,'yellow shot not fired');
  b.bullets.push({x:b.soul.x,y:b.soul.y-40,vx:0,vy:0,r:5,color:'white',age:1});
  const hp0=b.hp;for(let i=0;i<12;i++)updateBattle(.03);
  ok(!b.bullets.some(p=>!p.dead&&p.color==='white'),'shot did not destroy bullet');
  battleKey({code:'KeyX'});const s1=b.shots52[0];s1.y=b.box.y+6;updateBattle(.03);
  ok(b.hp<=hp0-2,'shot did not damage boss at box top');
  keys={ArrowUp:true};const yy=b.soul.y;updateBattle(.05);ok(Math.abs(b.soul.y-yy)<1,'yellow soul must stay on the firing line');
  keys={};drawBattle(1000);

  // PURPLE soul: line switching
  base(27);startBattle(27);b=battle;beginDodge();b.soulType43='purple';b.gravity=false;b.mirror=false;b.soulLine52=0;b.phase='dodge';b.inv=10;b.spawn=1000;b.bullets=[];b.soul.y=b.box.y+b.box.h/4;
  battleKey({code:'ArrowDown'});ok(b.soulLine52===1,'purple line switch failed');
  for(let i=0;i<20;i++)updateBattle(.05);
  ok(Math.abs(b.soul.y-(b.box.y+b.box.h/2))<12,'purple soul did not reach line: '+b.soul.y);
  drawBattle(1000);

  // KARMA: instant hit converts to poison that never kills
  base(20);startBattle(20);b=battle;beginDodge();b.phase='dodge';b.inv=0;b.dashT=0;b.bullets=[];b.beams52=[];b.spawn=1000;S.hp=100;
  battleHurt();ok(S.hp===99&&b.krPool>0,'karma conversion failed: hp='+S.hp+' kr='+b.krPool);
  S.hp=2;b.krPool=10;b.inv=10;for(let i=0;i<40;i++)updateBattle(.05);
  ok(S.hp>=1,'karma killed the player: '+S.hp);

  // homing + boomerang + beams spawn on late bosses
  base(23);startBattle(23);b=battle;beginDodge();b.phase='dodge';b.inv=10;b.soulType43='red';b.bullets=[];b.beams52=[];b.spawn=1;spawnPattern(); // k=2 -> violet
  ok(b.bullets.some(p=>p.color==='violet'),'homing bullet missing');
  const v=b.bullets.find(p=>p.color==='violet');b.soul.x=v.x+200;b.soul.y=v.y;const vx0=v.vx;updateBattle(.05);ok(v.vx>vx0,'homing does not steer');
  b.spawn=2;spawnPattern(); // k=3 -> boomerang
  ok(b.bullets.some(p=>p.boom52),'boomerang missing');
  b.spawn=3;spawnPattern(); // k=4 -> beam
  ok(b.beams52.length>0,'beam missing');
  const m=b.beams52[0];m.v=true;m.x=b.soul.x;m.t=m.warn+.01;b.inv=0;b.dashT=0;const hpB=S.hp;updateBattle(.02);ok(S.hp<hpB,'beam did not hurt');
  drawBattle(1000);

  // FLEE from wild battle
  base(1);enterRoom(1,1);dialogue=null;$('dialogue').classList.add('hidden');mission=null;startWild39();ok(battle&&battle.wild39,'wild battle did not start');battle.turn=8;
  for(let i=0;i<10&&battle;i++){battle.phase='menu';battleKey({code:'KeyQ'})}
  ok(!battle,'flee never succeeded');
  drawBattle(1000);

  // DEEP TALK at trust 3
  base(7);startBattle(7);b=battle;b.trust=3;b.phase='act';S.hp=10;S.maxhp=100;b.focus=20;
  battleKey({code:'KeyT'});ok(b.deep52&&S.hp===18&&b.focus===100,'deep talk failed: '+JSON.stringify({deep:b.deep52,hp:S.hp,focus:b.focus}));
  ok(b.message.includes('СМОТРИТЕЛЬ')||b.message.includes('молчание'),'deep talk line missing');

  R.ok=true;return R});
assert.deepStrictEqual(errors,[],'page errors: '+errors.join(' | '));
console.log(out);await br.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
