const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
(async()=>{const br=await chromium.launch({executablePath:'/usr/local/bin/chromium',args:['--no-sandbox']});const p=await br.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto('file://'+path.resolve('app/index.html'));
const out=await p.evaluate(()=>{
 const ok=(x,m)=>{if(!x)throw Error(m)}; const key=s=>'lt38release-save-'+s;
 const buttons=()=>[...$('panel-actions').querySelectorAll('button')];
 const reset=(c=0)=>{for(const s of ['auto',1,2,3,'battle','final'])localStorage.removeItem(key(s));resetTransient();S=fresh();S.chapter=c;S.maxChapter=c;S.intros[c]=true;mode='world';$('title').classList.add('hidden');$('game').classList.remove('hidden');enterRoom(c,1);dialogue=null;$('dialogue').classList.add('hidden');closeModal()};
 const die=()=>{inv=0;dash.t=0;S.hp=1;worldHurt(100)};
 const notes=[];
 reset();S.coins=111;writeSlot('auto');const prior=localStorage.getItem(key('auto'));S.coins=222;die();
 ok(mode==='death'&&deathPending57&&S.hp===0&&$('panel-title').textContent==='Вы умерли','world death screen');
 ok(buttons().map(b=>b.textContent).join('|')==='Загрузить последнее сохранение|Продолжить с начала главы|В главное меню','three choices');
 autosave();writeSlot(1);window.dispatchEvent(new Event('beforeunload'));closeModal();$('panel-close').click();
 ok(modalOpen()&&localStorage.getItem(key('auto'))===prior&&!localStorage.getItem(key(1)),'save overwritten or dialog dismissed');
 buttons()[0].click();ok(mode==='world'&&S.coins===111&&S.hp>0&&!modalOpen(),'load last save');notes.push('world: save protected and loaded');
 reset(2);S.coins=222;die();buttons()[1].click();ok(mode==='world'&&S.chapter===2&&S.room===0&&S.coins===222&&S.hp===S.maxhp,'chapter restart');ok(readSlot('auto').hp>0,'restart autosave');notes.push('chapter restart retains progress');
 reset();S.coins=111;writeSlot('auto');const saved=localStorage.getItem(key('auto'));S.coins=222;die();buttons()[2].click();ok(mode==='title'&&S===null&&!modalOpen()&&localStorage.getItem(key('auto'))===saved,'title overwrote save');ok(loadSlot('auto')&&S.coins===111,'continue after title');notes.push('title preserves save');
 reset();for(const s of ['auto',1,2,3,'battle','final'])localStorage.removeItem(key(s));die();ok(buttons()[0].disabled,'no save must disable load');buttons()[1].click();notes.push('no-save fallback');
 reset();S.coins=33;writeSlot(1);let one=JSON.parse(localStorage.getItem(key(1)));one.saved=200;localStorage.setItem(key(1),JSON.stringify(one));let auto=JSON.parse(localStorage.getItem(key('auto')));auto.saved=100;localStorage.setItem(key('auto'),JSON.stringify(auto));let foreign={...one,runId:'other',coins:99,saved:300};localStorage.setItem(key(2),JSON.stringify(foreign));die();ok($('panel-body').textContent.includes('Слот 1'),'most recent same-run slot');buttons()[0].click();ok(S.coins===33,'wrong slot loaded');notes.push('latest same-run save selected');
 for(const kind of ['boss','wild','arena','challenge','karma']){const c=kind==='karma'?20:kind==='challenge'?2:0;reset(c);if(kind==='wild')startWild39();else if(kind==='arena')startArena47(0);else if(kind==='challenge')challengeStart45(c);else startBattle(c);ok(!!battle,kind+' battle not started');beginDodge();battle.inv=0;battle.dashT=0;S.hp=kind==='karma'?3:1;battleHurt();ok(deathPending57&&S.hp===0&&!battle&&$('panel-title').textContent==='Вы умерли',kind+' death failed');buttons()[1].click();ok(S.hp===S.maxhp&&S.room===0,kind+' restart failed');notes.push(kind+' death');}
 reset(2);challengeStart45(2);ok(!!battle,'challenge start');battle.timedOut45=true;loseBattle();ok(!deathPending57&&$('panel-title').textContent==='Время вышло'&&S.hp>0,'timeout is not death');notes.push('challenge timeout unchanged');return notes;
});assert.deepStrictEqual(errors,[]);console.log(out.join('\n'));await br.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
