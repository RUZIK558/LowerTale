'use strict';
// Entry positions are tile centres; every exit has a full-width, connected landing.
const mapBeforeLandingFix=roomMap;
roomMap=function(c=S.chapter,r=S.room){const m=mapBeforeLandingFix(c,r);for(let y=1;y<MH-1;y++)for(let x=21;x<=23;x++)m.tiles[y][x]='.';for(let y=14;y<=16;y++)for(let x=1;x<MW-1;x++)m.tiles[y][x]='.';return m};
const collisionBeforeLandingFix=walkable;
walkable=function(x,y){if(!Number.isFinite(x)||!Number.isFinite(y))return false;for(const dx of[-10,10])for(const dy of[-8,8]){const v=tileAt(x+dx,y+dy);if(v==='#'||v==='A'&&S.polarity!==0||v==='B'&&S.polarity!==1)return false}return collisionBeforeLandingFix(x,y)};
function landingComponent(){const start=[22,15],seen=new Set(['22:15']),q=[start];for(let i=0;i<q.length;i++){const[x,y]=q[i];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy,k=xx+':'+yy;if(xx<1||xx>=MW-1||yy<1||yy>=MH-1||seen.has(k)||!walkable(xx*T+16,yy*T+16))continue;seen.add(k);q.push([xx,yy])}}return{seen,cells:q}}
function placeSafely(x=S.x,y=S.y,force=false){const component=landingComponent(),tx=Math.floor(x/T),ty=Math.floor(y/T);if(!force&&walkable(x,y)&&component.seen.has(tx+':'+ty)){checkpoint={x,y};return false}const cells=component.cells.filter(([xx,yy])=>roomMap().tiles[yy][xx]==='.');cells.sort((a,b)=>Math.hypot(a[0]*T+16-x,a[1]*T+16-y)-Math.hypot(b[0]*T+16-x,b[1]*T+16-y));const[xx,yy]=cells[0]||[22,15];S.x=xx*T+16;S.y=yy*T+16;S.vx=S.vy=0;route=[];target=null;keys={};dash.t=0;checkpoint={x:S.x,y:S.y};cam.x=clamp(S.x-W/2,0,MW*T-W);cam.y=clamp(S.y-H/2,0,MH*T-H);companion.x=S.x-30;companion.y=S.y+8;inv=Math.max(inv,1.2);return true}
const enterBeforeLandingFix=enterRoom;
enterRoom=function(c,r,entry='start'){enterBeforeLandingFix(c,r,entry);const landing={W:[2,15],E:[MW-3,15],N:[22,2],S:[22,MH-3],start:[5,15]}[entry]||[5,15];placeSafely(landing[0]*T+16,landing[1]*T+16,true);lightAlert={key:keyRoom(),charge:0,cooldown:0};autosave()};
const loadBeforeLandingFix=loadSlot;
loadSlot=function(slot='auto'){const ok=loadBeforeLandingFix(slot);if(ok){placeSafely();lightAlert={key:keyRoom(),charge:0,cooldown:0};updateHUD();autosave()}return ok};
const mechanicBeforeLightRules=mechanic;
mechanic=function(c=S.chapter,r=S.room){if(CHAPTERS[c]?.contour&&r>=1&&r<=8){if(r%3===2)return'dark';if(r%3===1)return'light'}return mechanicBeforeLightRules(c,r)};
const textBeforeLightRules=worldMechanicText;
worldMechanicText=function(){if(!S.unlocked[keyRoom()]&&mechanic()==='dark')return'Теневой контакт не работает на свету. Выключи фонарь L и активируй стойку.';return textBeforeLightRules()};
function hasPhotoGuard(){return S&&S.room>=1&&S.room<=8&&(CHAPTERS[S.chapter].contour&&S.room%3===0||CHAPTERS[S.chapter].kind==='stealth')}
// A single watcher protects the objective in each guarded room.
const PHOTO_WARNING=1,PHOTO_INTERVAL=1.2,PHOTO_DAMAGE=24;
function photoGuardPositions(c=S.chapter,r=S.room){const gx=r%2?33:28,gy=r%2?9:22;return [{x:(gx-3)*T+16,y:gy*T+16,radius:270}]}
// The whole marked radius is dangerous: walls do not create invisible safe spots.
function photoGuardCanSee(x,y){return !!(hasPhotoGuard()&&photoGuardPositions().some(g=>Math.hypot(x-g.x,y-g.y)<=g.radius))}
function guardSeesPlayer(){
 if(!hasPhotoGuard()||!S.lantern)return false;
 // Test the visible player footprint, so touching the boundary counts.
 return photoGuardPositions().some(g=>{
  const x=Math.max(S.x-15,Math.min(g.x,S.x+15)),y=Math.max(S.y-27,Math.min(g.y,S.y));
  return Math.hypot(x-g.x,y-g.y)<=g.radius;
 });
}
let lightAlert={key:null,charge:0,cooldown:0};
const entitiesBeforePhotoGuard=roomEntities;
roomEntities=function(){const a=entitiesBeforePhotoGuard();if(hasPhotoGuard()){const g=photoGuardPositions()[0];a.push({id:'photoeye',type:'photoeye',x:g.x,y:g.y,label:'Фотостраж · выключи L, чтобы пройти незамеченным'})}return a};
const interactBeforeLightRules=interact;
interact=function(id){if(!S||mode!=='world'||dialogue||puzzle||battle||modalOpen())return;if(id==='photoeye'){say(['Фотостраж замечает включённый фонарь в отмеченной зоне. Он наблюдает за целью комнаты. Шкала предупреждает 1 секунду: затем страж наносит тяжёлый урон каждые 1,2 секунды. Вся отмеченная зона опасна, даже за стеной. Выключи L — тревога начнёт спадать. Это не батарейка: вне зоны свет безопасен.']);return}if(id==='lever'&&mechanic()==='dark'){if(S.lantern){toast('Свет засвечивает теневой контакт. Выключи фонарь L.');return}unlockWorld();return}if(id==='puzzle'&&!solved(S.chapter,S.room)&&mechanic()==='dark'&&S.lantern){toast('Надписи видны только без засветки. Выключи фонарь L.');return}if(id==='puzzle'&&!solved(S.chapter,S.room)&&mechanic()==='light'&&!S.lantern){toast('Для чтения светового контура включи фонарь L.');return}if(id==='scene'&&CHAPTERS[S.chapter].kind==='stealth'&&S.lantern){toast('На служебном проходе свет выдаёт тебя. Сначала выключи L.');return}interactBeforeLightRules(id)};
const hintBeforeLightRules=currentHint;
currentHint=function(){if(S&&!battle&&!puzzle&&CHAPTERS[S.chapter].contour&&S.room>=1&&S.room<=8&&!solved(S.chapter,S.room)){const m=mechanic();if(m==='dark'&&S.lantern)return hintEntity('lever','Выключи фонарь L. Теневой контакт и его надписи засвечиваются; на стойке нажми Z. В этой главе решается «'+PUZZLE_NAMES[puzzleType(S.chapter,S.room)]+'».');if(m==='dark'&&!S.unlocked[keyRoom()])return hintEntity('lever','Фонарь выключен правильно. Подойди к теневому контакту и нажми Z, затем иди к механизму.');if(m==='light'&&!S.lantern)return hintEntity('lever','Для светового контакта включи L. В соседних теневых узлах свет нужно будет выключить.')}return hintBeforeLightRules()};
const worldBeforePhotoGuard=handleWorld;
handleWorld=function(dt){if(S&&mode==='world'&&!battle&&!puzzle&&!dialogue&&!modalOpen()&&!walkable(S.x,S.y))placeSafely();worldBeforePhotoGuard(dt);if(!S||mode!=='world'||battle||puzzle||dialogue||modalOpen()||document.hidden)return;if(lightAlert.key!==keyRoom())lightAlert={key:keyRoom(),charge:0,cooldown:0};lightAlert.cooldown=Math.max(0,lightAlert.cooldown-dt);if(guardSeesPlayer()){lightAlert.charge=Math.min(PHOTO_WARNING,lightAlert.charge+dt);if(lightAlert.charge>=PHOTO_WARNING&&lightAlert.cooldown===0){worldHurt(PHOTO_DAMAGE,true);lightAlert.cooldown=PHOTO_INTERVAL;toast('Фотостраж заметил свет. Выключи L или выйди из отмеченной зоны.')}}else lightAlert.charge=Math.max(0,lightAlert.charge-dt*2);};
// The range is painted in world coordinates, beneath actors and props.
function drawPhotoGuardRange(){
 if(!S||!hasPhotoGuard())return;
 ctx.save();
 for(const g of photoGuardPositions()){
  ctx.fillStyle=S.lantern?'#f2bb6420':'#7b9caf0b';ctx.beginPath();ctx.arc(g.x,g.y,g.radius,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=lightAlert.charge>.5?'#f3b78b':'#7396aa';ctx.lineWidth=1.5;ctx.setLineDash([]);ctx.stroke();
 }
 ctx.restore();
}
const drawBeforePhotoGuard=drawWorld;
drawWorld=function(t){drawBeforePhotoGuard(t);if(!S||!hasPhotoGuard())return;ctx.save();
 ctx.fillStyle='#0a1321e8';ctx.fillRect(230,88,500,34);ctx.fillStyle=S.lantern?'#f0cf98':'#99d3bd';ctx.font='12px "IBM Plex Mono"';ctx.textAlign='center';ctx.fillText(S.lantern?'ФОТОСТРАЖ · свет привлекает внимание · L: выключить':'ФОТОСТРАЖ · фонарь выключен · ты не засвечен',480,106);ctx.fillStyle='#513c39';ctx.fillRect(240,114,480,4);ctx.fillStyle='#efbd8d';ctx.fillRect(240,114,480*lightAlert.charge/PHOTO_WARNING,4);ctx.restore()};
const drawEntityBeforePhotoGuard=drawEntity;
drawEntity=function(e,t){
 if(e.type!=='photoeye')return drawEntityBeforePhotoGuard(e,t);
 ctx.save();const x=e.x,y=e.y;ctx.fillStyle='#131f30';ctx.fillRect(x-18,y-18,36,36);ctx.strokeStyle='#e6bd8b';ctx.beginPath();ctx.ellipse(x,y,13,7,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle=S.lantern?'#ffd79b':'#88b4be';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();ctx.restore();
};
window.addEventListener('keydown',e=>{if(e.code!=='KeyL'||!S||mode!=='world'||dialogue||puzzle||battle||modalOpen()||e.target.tagName==='INPUT')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;S.lantern=!S.lantern;updateHUD();autosave();toast(S.lantern?'Фонарь включён. Следи за фотостражами и теневыми контактами.':'Фонарь выключен. Теневые контакты доступны, фотостраж не замечает свет.')},true);
