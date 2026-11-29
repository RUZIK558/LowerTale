'use strict';
const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'/usr/local/bin/chromium',args:['--no-sandbox']}),page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>false});document.hasFocus=()=>true;window.requestAnimationFrame=()=>0});await page.goto('file://'+path.resolve('app/index.html'));
 const result=await page.evaluate(()=>{
  const ok=(v,m)=>{if(!v)throw Error(m)};settings.difficulty='normal';mode='world';$('title').classList.add('hidden');$('game').classList.remove('hidden');let count=0;
  for(let c=0;c<30;c++)if(CHAPTERS[c].contour){
   resetTransient();S=fresh();S.intros[c]=true;S.maxChapter=c;enterRoom(c,6,'W');dialogue=null;$('dialogue').classList.add('hidden');closeModal();
   ok(mechanic(c,6)==='sluice55','mechanic missing '+c);ok(currentHint().text.includes('клапан'),'hint missing '+c);
   const target=sluiceTarget55(c),plan=SLUICE_PLANS55[c%SLUICE_PLANS55.length];ok(target!==0,'empty target '+c);
   for(let i=0;i<4;i++)ok(sluiceToggle55(0,i)!==target,'too easy '+c);
   interact('lever');ok(modalOpen()&&$('sluice55').children.length===4,'modal missing '+c);
   const first=[0,1,2,3].find(i=>plan&(1<<i));$('sluice55').querySelectorAll('button')[first].click();const partial=sluiceState55();ok(partial!==0&&!S.unlocked[keyRoom()],'premature completion '+c);
   closeModal();writeSlot();let saved=readSlot();ok(saved.sluice55[keyRoom()]===partial,'partial progress not saved '+c);
   interact('lever');ok(sluiceState55()===partial,'progress not restored '+c);
   for(let i=0;i<4;i++)if((plan&(1<<i))&&i!==first)$('sluice55').querySelectorAll('button')[i].click();
   ok(S.unlocked[keyRoom()]&&!modalOpen(),'completion failed '+c);count++;
  }
  S=fresh();S.intros[0]=true;mode='world';enterRoom(0,6);dialogue=null;$('dialogue').classList.add('hidden');closeModal();writeSlot(1);interact('lever');let target=sluiceTarget55(0),next=sluiceHint55(0,target);ok(next&&SLUICE_NAMES55.includes(next),'invalid hint');[...$('panel-actions').children].find(b=>b.textContent==='Подсказка').click();ok(S.hintCount===1&&$('sluice55-message').textContent.includes(next),'hint not recorded');ok(readSlot(1).hintCount===1,'sluice hint lost after loading older save');$('sluice55').querySelector('button').click();[...$('panel-actions').children].find(b=>b.textContent==='Сбросить').click();ok(sluiceState55()===0,'reset failed');closeModal();
  return {chapters:count,progress:true,hint:true,reset:true};
 });
 assert.deepEqual(errors,[]);console.log('PASS',result);await browser.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
