'use strict';
const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'/usr/local/bin/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>false});document.hasFocus=()=>true;window.requestAnimationFrame=()=>0});
 await page.goto('file://'+path.resolve('app/index.html'));
 const result=await page.evaluate(()=>{
  const ok=(v,m)=>{if(!v)throw Error(m)};
  S=fresh();S.maxChapter=29;mode='world';$('title').classList.add('hidden');$('game').classList.remove('hidden');
  let guarded=0,checks=0;
  for(let c=0;c<30;c++)for(let r=0;r<12;r++){
   S.chapter=c;S.room=r;GRAPH=graphFor(c);S.lantern=true;S.polarity=0;
   const expected=r>=1&&r<=8&&(CHAPTERS[c].contour&&r%3===0||CHAPTERS[c].kind==='stealth');
   ok(!!hasPhotoGuard()===expected,'incorrect guard room '+c+':'+r);
   if(!expected){ok(!roomEntities().some(e=>e.id==='photoeye'),'guard outside designated room '+c+':'+r);continue}guarded++;
   const eyes=roomEntities().filter(e=>e.id==='photoeye');ok(eyes.length===1,'expected exactly one guard entity '+c+':'+r);
   const guards=photoGuardPositions(),gx=(r%2?33:28)*T,gy=(r%2?9:22)*T;
   ok(guards.length===1,'guard count '+c+':'+r);ok(eyes[0].x===guards[0].x&&eyes[0].y===guards[0].y,'entity and visible guard differ '+c+':'+r);
   for(const g of guards)ok(tileAt(g.x,g.y)!=='#','guard in wall '+c+':'+r);
   // Sample all walkable positions in interaction range: none hide from the objective camera.
   for(let dy=-60;dy<=60;dy+=8)for(let dx=-60;dx<=60;dx+=8){
    if(Math.hypot(dx,dy)>=62||!walkable(gx+dx,gy+dy))continue;
    checks++;ok(photoGuardCanSee(gx+dx,gy+dy),'unguarded objective approach '+c+':'+r+' '+dx+','+dy);
   }
   S.x=gx;S.y=gy;ok(nearest()?.id===(CHAPTERS[c].contour?'puzzle':r<=6?'scene':'witness'),'guard blocks objective interaction '+c+':'+r);ok(guardSeesPlayer(),'light undetected');S.lantern=false;ok(!guardSeesPlayer(),'darkness detected');
   // The objective remains accessible with the light off, at either polarity.
   for(const pol of [0,1]){
    S.polarity=pol;const seen=new Set(['5:15']),q=[[5,15]];
    for(let i=0;i<q.length;i++){const[x,y]=q[i];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy,k=xx+':'+yy;if(xx<1||yy<1||xx>=MW-1||yy>=MH-1||seen.has(k)||!walkable(xx*T+16,yy*T+16))continue;seen.add(k);q.push([xx,yy])}}
    ok(seen.has((r%2?33:28)+':'+(r%2?9:22)),'objective unreachable '+c+':'+r+' polarity '+pol);
   }
  }
  // Warnings, damage, repeat interval, darkness and paused gameplay.
  S=fresh();S.intros[0]=true;settings.difficulty='normal';enterRoom(0,3,'W');dialogue=null;closeModal();S.maxhp=S.hp=200;S.x=33*T+16;S.y=9*T+16;S.lantern=true;keys={};inv=0;lightAlert={key:keyRoom(),charge:0,cooldown:0};
  handleWorld(.5);ok(S.hp===200&&lightAlert.charge===.5,'warning missing');
  handleWorld(.5);ok(S.hp===176,'guard damage incorrect '+S.hp);handleWorld(.6);ok(S.hp===176,'attack cooldown missing');handleWorld(.6);ok(S.hp===152,'repeat attack incorrect '+S.hp);
  // Circle and hitbox agree, including edges and spots shielded by a wall.
  const g=photoGuardPositions()[0];
  S.x=g.x+g.radius+14;S.y=g.y+10;ok(guardSeesPlayer(),'visible body touching circle should be detected');
  S.x=g.x+g.radius+16;S.y=g.y+10;ok(!guardSeesPlayer(),'body outside circle detected');
  let blocked=null;
  for(let dy=-260;dy<=260&&!blocked;dy+=8)for(let dx=-260;dx<=260&&!blocked;dx+=8){
   const x=g.x+dx,y=g.y+dy;if(Math.hypot(dx,dy)>g.radius-20||!walkable(x,y))continue;
   if(Array.from({length:31},(_,i)=>tileAt(g.x+dx*(i+1)/32,g.y+dy*(i+1)/32)).includes('#'))blocked={x,y};
  }
  ok(blocked,'test needs a position behind a wall');
  S.x=blocked.x;S.y=blocked.y;ok(guardSeesPlayer(),'wall creates hidden safe spot inside circle');
  lightAlert={key:keyRoom(),charge:0,cooldown:0};inv=0;const before=S.hp;
  handleWorld(.5);handleWorld(.5);ok(S.hp===before-PHOTO_DAMAGE,'no damage behind wall in zone');
  S.lantern=false;handleWorld(1);ok(S.hp===before-PHOTO_DAMAGE&&lightAlert.charge===0,'darkness not safe');
  S.lantern=true;dialogue={pages:['pause'],index:0};handleWorld(2);ok(S.hp===before-PHOTO_DAMAGE&&lightAlert.charge===0,'dialogue should pause guard');dialogue=null;
  // The warning overlay must reach the actual canvas edge, not stop 30px early.
  settings.motion=false;fade=0;cam.x=0;cam.y=0;
  const oldPositions=photoGuardPositions;
  photoGuardPositions=()=>[{x:480,y:450,radius:270}];
  S.lantern=true;drawWorld(0);
  const withZone=[...ctx.getImageData(520,H-10,1,1).data];
  const oldHas=hasPhotoGuard;hasPhotoGuard=()=>false;drawWorld(0);
  const withoutZone=[...ctx.getImageData(520,H-10,1,1).data];
  hasPhotoGuard=oldHas;photoGuardPositions=oldPositions;
  ok(withZone.some((v,i)=>v!==withoutZone[i]),'guard zone clipped before bottom canvas edge');
  // A range edge through the hero must not recolor or cover opaque sprite pixels.
  const eye=photoGuardPositions()[0];S.x=eye.x+eye.radius;S.y=eye.y+12;
  cam.x=Math.round(S.x-480);cam.y=0;S.moving=false;inv=0;
  companion.x=0;companion.y=0;drawWorld(0);
  const heroX=Math.round(S.x-cam.x),heroY=Math.round(S.y-cam.y-13);
  const withRange=[...ctx.getImageData(heroX,heroY,1,1).data];
  const oldDrawRange=drawPhotoGuardRange;drawPhotoGuardRange=()=>{};
  companion.x=0;companion.y=0;drawWorld(0);
  const noRange=[...ctx.getImageData(heroX,heroY,1,1).data];
  drawPhotoGuardRange=oldDrawRange;
  ok(withRange.every((v,i)=>v===noRange[i]),'guard range covers hero sprite');
  return {guarded,checks,damage:PHOTO_DAMAGE,warning:PHOTO_WARNING,interval:PHOTO_INTERVAL};
 });
 assert.deepEqual(errors,[]);console.log('PASS',result);await browser.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
