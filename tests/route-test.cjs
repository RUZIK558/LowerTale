'use strict';
const {chromium}=require('playwright'), path=require('path'), assert=require('assert');
(async()=>{
  const br=await chromium.launch({headless:true,executablePath:'/usr/local/bin/chromium',args:['--no-sandbox']});
  const page=await br.newPage({viewport:{width:1280,height:720}}), errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  await page.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>false});document.hasFocus=()=>true});
  await page.goto('file://'+path.resolve('app/index.html'));
  const r=await page.evaluate(()=>{
    const ok=(x,m)=>{if(!x)throw Error(m)};
    const base=()=>{resetTransient();S=fresh();S.maxChapter=12;S.intros[0]=true;mode='world';$('title').classList.add('hidden');$('game').classList.remove('hidden');enterRoom(0,0);closeModal()};

    // functions exposed
    ok(typeof routeStats==='function' && typeof routeTier==='function' && typeof routeLine==='function' && typeof routeReachable==='function' && typeof routeJournal==='function','route functions missing');

    base();
    let s=routeStats(S); ok(s.kills===0 && s.spared===0 && s.helped===0 && s.proof===0,'clean stats');
    ok(routeTier(S).id==='start','start tier, got '+JSON.stringify(routeTier(S)));

    S.spared=2; S.helped={0:true};
    ok(routeTier(S).id==='mercy','mercy tier');
    ok(routeLine(S).length>0,'mercy line');
    S.kills=2; ok(routeTier(S).id==='careful','careful tier');
    S.kills=4; ok(routeTier(S).id==='silent','silent tier');

    // reachable ending thresholds (pure)
    base();
    for(let c=0;c<20;c++){S.helped[c]=true;S.memories[keyRoom(c,7)]=true;S.memories[keyRoom(c,8)]=true}
    S.kills=0; S.bosses[27]='spare';
    ok(routeReachable(S)==='sea','pacifist reachable sea, got '+routeReachable(S));
    S.bosses[27]='kill'; ok(routeReachable(S)==='break','rin killed => break, got '+routeReachable(S));

    // journal integration (both chapter systems share the block)
    base(); S.kills=4;
    openJournal(0);
    const t=$('panel-body').textContent;
    ok(t.includes('Маршрут'),'journal route block present');
    ok(t.includes('Путь тишины'),'journal reflects tier');
    ok(t.includes('Основных убийств'),'journal shows stats');
    closeModal();

    // save schema untouched
    ok(validSave(S),'save still valid');

    return {tiers:[routeTier(S).id]};
  });
  assert.deepStrictEqual(errors, [], 'page errors: '+errors.join(' | '));
  console.log(JSON.stringify(r));
  await br.close();
})().catch(e=>{console.error(e);process.exit(1)});
