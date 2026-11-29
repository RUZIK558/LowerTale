'use strict';
const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const br=await chromium.launch({executablePath:'/usr/local/bin/chromium',args:['--no-sandbox']}),p=await br.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>window.requestAnimationFrame=()=>0);await p.goto('file://'+path.resolve('app/index.html'));
const result=await p.evaluate(()=>{const ok=(b,m)=>{if(!b)throw Error(m)};let checked=0;
 function reset(c){resetTransient();S=fresh();S.chapter=c;S.maxChapter=c;S.intros[c]=true;S.midpoints[c]=true;mode='world';$('title').classList.add('hidden');$('game').classList.remove('hidden');enterRoom(c,11);dialogue=null;$('dialogue').classList.add('hidden');closeModal()}
 for(let c=0;c<30;c++){
  reset(c);const required=keyRooms60(c);ok(required.length===2&&new Set(required).size===2&&required[0]===1&&jobDef37(c).rooms.includes(required[1]),c+' key rooms');
  job37(c).done=true;for(let r=1;r<=6;r++)if(!required.includes(r))S.solved[keyRoom(c,r)]=true;
  ok(mainSolved(c)===4&&!keyReady60(c),c+' unrelated stages satisfy requirement');interact('boss');ok(!battle&&!S.bosses[c],c+' gate bypassed');dialogue=null;$('dialogue').classList.add('hidden');closeModal();
  S.solved[keyRoom(c,required[0])]=true;ok(keyCount60(c)===1&&!keyReady60(c),c+' one stage gate');
  const hint=currentHint();ok(hint.text.includes(CHAPTERS[c].rooms[required[1]]),c+' wrong route hint: '+hint.text);
  S.solved[keyRoom(c,required[1])]=true;for(let r=1;r<=6;r++)if(!required.includes(r))delete S.solved[keyRoom(c,r)];ok(mainSolved(c)===2&&keyReady60(c),c+' two-stage gate');
  updateHUD();ok($('objective').textContent.includes('развязка'),c+' incorrect HUD');
  openMap(c);ok($('panel-body').textContent.includes('ключевые этапы')&&$('map-grid').textContent.match(/★ Ключевой этап/g).length===2,c+' map does not identify key stages');closeModal();
  interact('boss');ok(CHAPTERS[c].hasBoss?!!battle:!!S.bosses[c],c+' ordinary path locked');
  resetTransient();dialogue=null;closeModal();checked++;
 }
 reset(0);S.midpoints[0]=false;job37(0).done=true;for(const r of keyRooms60(0))S.solved[keyRoom(0,r)]=true;interact('boss');ok(!battle&&dialogue?.pages[0]===CHAPTERS[0].reveal,'missing story reveal before boss');dialogue.chars=999;advanceDialogue();ok(!!battle&&S.midpoints[0],'story reveal did not lead to boss');
 reset(1);S.room=1;GRAPH=graphFor(1);S.intros[1]=true;const beat=CHAPTERS[1].beats[0][1];interact('scene');ok(dialogue?.pages[0]===beat,'scene setup absent');dialogue.chars=999;advanceDialogue();ok(mission?.r===1&&modalOpen(),'scene not opened');
 const m=mission;m.input=m.notes.slice();finishScene();ok(dialogue&&!dialogue.pages.includes(beat)&&dialogue.pages[0]===sceneOutcome60(m.kind),'scene completion repeats setup');
 return checked;
});assert.equal(result,30);assert.deepEqual(errors,[]);console.log('PASS 30 chapter gates, optional stages, hints, map and story pacing');await br.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
