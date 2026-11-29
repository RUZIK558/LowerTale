'use strict';
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
(async()=>{
const br=await chromium.launch({headless:true,executablePath:'/usr/local/bin/chromium',args:['--no-sandbox']});
const page=await br.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>false});document.hasFocus=()=>true});
await page.goto('file://'+path.resolve('app/index.html'));
const out=await page.evaluate(()=>{
  const ok=(x,m)=>{if(!x)throw Error(m)};
  // --- все 360 комнат: связность, сюжетные точки, уникальность ---
  const sigs=new Set(),topos=new Set();let floors=0;
  for(let c=0;c<30;c++)for(let r=0;r<12;r++){
    const map=roomMap(c,r),tiles=map.tiles,g=graphFor(c)[r];
    ok(map.topo&&TOPO53.includes(map.topo),'topology missing at '+c+':'+r);
    if(r>=1&&r<=8)topos.add(map.topo);
    let floor=0;const flat=[];
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(tiles[y][x]!=='#')floor++;flat.push(tiles[y][x]==='#'?'1':'0')}
    const frac=floor/(MW*MH);floors+=frac;
    ok(frac>0.1&&frac<0.85,'weird floor fraction '+frac.toFixed(2)+' at '+c+':'+r+' topo '+map.topo);
    sigs.add(flat.join(''));
    // BFS из точки появления
    const seen=new Set([15*MW+5]),q=[[5,15]];
    ok(tiles[15][5]!=='#','start tile walled at '+c+':'+r);
    while(q.length){const[x,y]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy,k=yy*MW+xx;if(xx<0||yy<0||xx>=MW||yy>=MH||seen.has(k)||tiles[yy][xx]==='#')continue;seen.add(k);q.push([xx,yy])}}
    // Actual spawn and key locations must stay connected in either polarity.
    for(const polarity of [0,1]){
      const reachable=new Set([15*MW+5]),queue=[[5,15]];
      for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy,k=yy*MW+xx,t=tiles[yy]?.[xx];if(xx<1||yy<1||xx>=MW-1||yy>=MH-1||reachable.has(k)||!t||t==='#'||t==='A'&&polarity!==0||t==='B'&&polarity!==1)continue;reachable.add(k);queue.push([xx,yy])}}
      for(const [x,y] of keyTiles53(c,r))ok(reachable.has(y*MW+x),'blocked polarity '+polarity+' at '+c+':'+r+' tile '+x+','+y);
    }
    ok(tiles[15][22]==='.', 'landing component center blocked at '+c+':'+r);
    const need=[];
    for(const d of Object.keys(g)){const[dx,dy]={W:[2,15],E:[41,15],N:[22,3],S:[22,26]}[d];need.push([dx,dy]);ok(tiles[dy][dx]!=='#'&&seen.has(dy*MW+dx),'door '+d+' unreachable at '+c+':'+r+' topo '+map.topo)}
    if(r===0)need.push([11,8],[28,22],[22,25],[33,9]);else if(r>=1&&r<=8)need.push([r%2?33:28,r%2?9:22],[8,24],[11,8],[11,20],[26,20],[34,23],[25,17]);else if(r===9)need.push([28,15],[11,8]);else if(r===10)need.push([28,22],[11,8]);else need.push([28,15]);
    for(const[x,y]of need)ok(tiles[y][x]!=='#'&&seen.has(y*MW+x),'key tile '+x+','+y+' unreachable at '+c+':'+r+' topo '+map.topo);
  }
  ok(sigs.size===360,'maps not unique: '+sigs.size+'/360');
  ok(topos.size>=9,'topology variety too low: '+[...topos].join(','));
  // --- сюжетный слой: интро комнаты и досье ---
  resetTransient();S=fresh();S.maxChapter=2;mode='world';$('title').classList.add('hidden');$('game').classList.remove('hidden');
  S.intros[0]=true;enterRoom(0,0,'start');closeModal();
  ok(!dialogue,'hub must not show room intro');
  enterRoom(0,1,'W');ok(dialogue&&dialogue.pages[0]===CHAPTERS[0].beats[0][1],'contour clue missing');
  dialogue=null;$('dialogue').classList.add('hidden');
  enterRoom(0,1,'W');ok(!dialogue,'room clue repeats on revisit');
  for(const r of [2,3,4]){enterRoom(0,r,'W');ok(!!dialogue,'story clue missing');dialogue=null;$('dialogue').classList.add('hidden')}
  for(const r of [9,10,11]){enterRoom(0,r,'W');ok(!dialogue,'generic room intro interrupts exploration')}
  S.intros[1]=true;enterRoom(1,1,'W');ok(!dialogue,'scene room should not repeat the interaction dialogue');
  S.intros[0]=true;enterRoom(0,0,'start');dialogue=null;$('dialogue').classList.add('hidden');
  // досье в журнале
  S.midpoints[0]=true;S.bosses[0]='spare';openJournal(0);
  const html=$('panel-body').innerHTML;ok(html.includes('ДЕЛО О ПОСЛЕДНЕЙ ПОСЫЛКЕ'),'case file missing');
  ok(html.includes('пощажен'),'suspect status missing');
  S.maxChapter=29;const noBoss=CHAPTERS.findIndex((ch,c)=>!ch.hasBoss&&c>=2);ok(noBoss>=0,'expected chapter without story boss');const dossier=caseFileHTML53(S);ok(!dossier.includes(esc(CHAPTERS[noBoss].boss)+'</strong> — '+esc(CHAPTERS[noBoss].zone)),'dossier lists a nonexistent boss');S.bosses[noBoss]='complete';S.bypass45={[noBoss]:true};ok(caseFileHTML53(S).includes('<strong>Страж развилки</strong> — '+esc(CHAPTERS[noBoss].zone)),'optional challenge guard missing from dossier');
  closeModal();
  return{unique:sigs.size,topologies:[...topos],avgFloor:(floors/360).toFixed(2)}});
assert.deepStrictEqual(errors,[],'page errors: '+errors.join(' | '));
console.log(out);await br.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
