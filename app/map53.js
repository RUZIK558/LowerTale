'use strict';
// map53 — авторские топологии комнат. Заменяет процедурную «бубликовую» карту:
// каждая комната каждой главы теперь имеет собственную архитектуру, как в Undertale.
const TOPO53=['avenue','shaft','ring','spiral','twin','maze','plaza','switchback','gallery','cross','docks','arena'];
function grid53(){return Array.from({length:MH},()=>Array.from({length:MW},()=>'#'))}
function carve53(t,x,y,w,h){for(let yy=Math.max(1,y);yy<Math.min(MH-1,y+h);yy++)for(let xx=Math.max(1,x);xx<Math.min(MW-1,x+w);xx++)t[yy][xx]='.'}
function hall53(t,x1,y1,x2,y2,th=2){carve53(t,Math.min(x1,x2),y1,Math.abs(x2-x1)+1,th);carve53(t,x2,Math.min(y1,y2),th,Math.abs(y2-y1)+1)}
const TOPO_BUILD53={
avenue(t,rand){carve53(t,2,13,40,4);for(const x of [7+Math.floor(rand()*4),19+Math.floor(rand()*4),31+Math.floor(rand()*4)]){carve53(t,x,4,3,9);carve53(t,x,17,3,9);carve53(t,x-2,3,7,3);carve53(t,x-2,24,7,3)}},
shaft(t,rand){carve53(t,20,2,4,26);const flip=rand()<.5,ys=[5,11,17,23].map(y=>y+Math.floor(rand()*2));for(let i=0;i<ys.length;i++){const left=(i%2===0)!==flip;carve53(t,left?4:20,ys[i],left?17:20,3);carve53(t,left?3:37,ys[i]-1,4,5)}},
ring(t,rand){carve53(t,5,4,34,3);carve53(t,5,23,34,3);carve53(t,5,4,3,22);carve53(t,36,4,3,22);carve53(t,15,10,14,9);for(let i=0;i<4;i++)carve53(t,17+Math.floor(rand()*10),11+Math.floor(rand()*7),2,2)},
spiral(t,rand){const left=3+Math.floor(rand()*3),inner=7+Math.floor(rand()*3),right=35+Math.floor(rand()*3),bottom=22+Math.floor(rand()*3);carve53(t,left,4,right-left+3,3);carve53(t,right,4,3,bottom-1);carve53(t,inner,bottom,right-inner+3,3);carve53(t,inner,9,3,bottom-6);carve53(t,inner,9,26,3);carve53(t,inner+23,9,3,11);carve53(t,14,17,inner+12,3);carve53(t,14,14,3,6);carve53(t,14,14,13,3)},
twin(t,rand){carve53(t,3,8,38,3);carve53(t,3,19,38,3);const xs=[8+Math.floor(rand()*5),19+Math.floor(rand()*5),30+Math.floor(rand()*5)];for(const x of xs)carve53(t,x,8,3,14)},
maze(t,rand){const cw=9,chh=6;for(let j=0;j<4;j++)for(let i=0;i<4;i++)carve53(t,3+i*(cw+1),3+j*(chh+1),cw,chh);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=3+i*(cw+1)+cw,y=3+j*(chh+1)+chh;if(i<3&&(j===0||rand()<.75))carve53(t,x,y-2,1,3);if(j<3&&rand()<.75)carve53(t,x-4,y,3,1)}},
plaza(t,rand){carve53(t,3,3,38,24);for(let i=0;i<7;i++){const w=2+Math.floor(rand()*3),h=2+Math.floor(rand()*2),x=5+Math.floor(rand()*32),y=5+Math.floor(rand()*18);if(Math.abs(y+1-15)<=3&&Math.abs(x+1-22)<=4)continue;for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(xx>3&&yy>3&&xx<39&&yy<25)t[yy][xx]='#'}},
switchback(t,rand){const flip=rand()<.5,rows=[4,11,18,25].map(y=>y+Math.floor(rand()*2));for(let i=0;i<rows.length;i++){carve53(t,3,rows[i],38,2);if(i<rows.length-1){const left=(i%2===0)!==flip;carve53(t,left?3:38,rows[i],3,rows[i+1]-rows[i]+2)}}},
gallery(t,rand){const rooms=[[3,3],[16,4],[29,3],[4,16],[17,17],[30,16]].map(([x,y])=>[x+Math.floor(rand()*3)-1,y+Math.floor(rand()*3)-1]);for(const[x,y]of rooms)carve53(t,x,y,11,9);let px=rooms[0][0]+5,py=rooms[0][1]+4;for(const[rx,ry]of rooms.slice(1)){hall53(t,px,py,rx+5,ry+4);px=rx+5;py=ry+4}},
cross(t,rand){carve53(t,13+Math.floor(rand()*3),7+Math.floor(rand()*3),15+Math.floor(rand()*4),12+Math.floor(rand()*3));carve53(t,20,2,4,26);carve53(t,2,13,40,4)},
docks(t,rand){carve53(t,3,5,38,5);carve53(t,3,20,38,5);for(const x of [9+Math.floor(rand()*3),21+Math.floor(rand()*3),33+Math.floor(rand()*3)])carve53(t,x,8,2,14);for(let y=11;y<19;y++)for(let x=4;x<40;x++)if(t[y][x]==='#')t[y][x]='~'},
arena(t,rand){carve53(t,4,4,36,22);for(const[x,y]of[[8,8],[33,8],[8,20],[33,20]]){const jx=x+Math.floor(rand()*3)-1,jy=y+Math.floor(rand()*3)-1;for(let yy=jy;yy<jy+3;yy++)for(let xx=jx;xx<jx+3;xx++)if(xx>4&&yy>4&&xx<38&&yy<24)t[yy][xx]='#'}}};
function topoFor53(c,r){if(r===11)return'arena';if(r===0)return['plaza','cross','gallery'][c%3];if(r===9)return['arena','ring','plaza'][(c+r)%3];if(r===10)return['gallery','cross','switchback'][(c+r)%3];const pool=['avenue','shaft','ring','spiral','twin','maze','plaza','switchback','gallery','cross','docks'];return pool[(c*13+r*5+3)%pool.length]}
function keyTiles53(c,r){const g=graphFor(c)[r],pts=[[5,15],[22,15]];for(const d of Object.keys(g)){if(d==='W')pts.push([2,15]);if(d==='E')pts.push([41,15]);if(d==='N')pts.push([22,2]);if(d==='S')pts.push([22,27])}
if(r===0)pts.push([11,8],[28,22],[22,25],[33,9],[11,20],[26,20],[28,15]);else if(r<=8)pts.push([r%2?33:28,r%2?9:22],[8,24],[11,8],[11,20],[26,20],[34,23],[25,17],[16,15],[30,15],[22,25]);else if(r===9)pts.push([28,15],[11,8],[22,25]);else if(r===10)pts.push([28,22],[11,8],[22,25]);else pts.push([28,15],[22,25]);return pts}
const roomMapBefore53=roomMap;
roomMap=function(c=S.chapter,r=S.room){const k=c+':'+r;if(mapCache.has(k))return mapCache.get(k);const rand=seeded(c*173+r*271+33),tiles=grid53(),topo=topoFor53(c,r);
TOPO_BUILD53[topo](tiles,rand);
// Двери — всегда на своих местах у краёв.
const g=graphFor(c)[r];for(const d of Object.keys(g)){if(d==='E')carve53(tiles,41,14,2,3);if(d==='W')carve53(tiles,1,14,2,3);if(d==='N')carve53(tiles,21,1,3,2);if(d==='S')carve53(tiles,21,27,3,2)}
// Все сюжетные точки расчищены 3×3 и соединены между собой.
const keys=keyTiles53(c,r),cleared=new Set();for(const[x,y]of keys){carve53(tiles,x-1,y-1,3,3);for(let yy=y-1;yy<=y+1;yy++)for(let xx=x-1;xx<=x+1;xx++)cleared.add(yy*MW+xx)}
let[px,py]=keys[0];for(const[x,y]of keys.slice(1)){
 hall53(tiles,px,py,x,y);
 // Keep the connecting route free of pillars and polarity gates at all times.
 for(let yy=py;yy<py+2;yy++)for(let xx=Math.min(px,x);xx<=Math.max(px,x);xx++)cleared.add(yy*MW+xx);
 for(let yy=Math.min(py,y);yy<=Math.max(py,y);yy++)for(let xx=x;xx<x+2;xx++)cleared.add(yy*MW+xx);
 px=x;py=y
}
// Keep a clear sightline around the guarded objective; cover is still useful elsewhere.
if(r>=1&&r<=8&&(CHAPTERS[c].contour&&r%3===0||CHAPTERS[c].kind==='stealth')){
 const gx=r%2?33:28,gy=r%2?9:22;
 carve53(tiles,gx-5,gy-4,9,9);
 for(let y=gy-4;y<=gy+4;y++)for(let x=gx-5;x<=gx+3;x++)cleared.add(y*MW+x);
}
// Декоративные колонны — у каждой главы свой силуэт даже в одной топологии.
const dn=r===0?6:r>=9?3:2;for(let i=0;i<dn;i++)for(let g2=0;g2<40;g2++){const x=4+Math.floor(rand()*34),y=3+Math.floor(rand()*22);let okFree=true;for(let yy=y-1;yy<=y+2&&okFree;yy++)for(let xx=x-1;xx<=x+2;xx++)if(tiles[yy]&&tiles[yy][xx]!=='.'){okFree=false;break}if(okFree&&![y*MW+x,y*MW+x+1,(y+1)*MW+x,(y+1)*MW+x+1].some(k=>cleared.has(k))){for(let yy=y;yy<y+2;yy++)for(let xx=x;xx<x+2;xx++)tiles[yy][xx]='#';break}}
// Опасности и особые плитки — узором по теме главы, не на сюжетных точках.
if(r>0&&r<12){const budget=r<=8?16:8,types=[['^','~','I'],['!','~','I'],['^','~','>']][c%3],pat=(c+r)%4;let placed=0,guard=0;
const put=(x,y,v)=>{if(x<2||y<2||x>=MW-2||y>=MH-2||tiles[y][x]!=='.'||cleared.has(y*MW+x))return false;tiles[y][x]=v;return true};
if(pat===0){const cx=22,cy=15;for(let i=0;i<budget;i++){const a=rand()*Math.PI*2,rr=5+Math.floor(rand()*7);placed+=put(Math.round(cx+Math.cos(a)*rr*1.7),Math.round(cy+Math.sin(a)*rr),types[i%types.length])?1:0}}
else if(pat===1){const row=6+Math.floor(rand()*16);for(let i=0;i<budget;i++)placed+=put(6+Math.floor(rand()*32),row+Math.floor(rand()*3)-1,types[i%types.length])?1:0}
else if(pat===2){for(let i=0;i<budget;i++){const cx2=6+Math.floor(rand()*32),cy2=4+Math.floor(rand()*20);put(cx2,cy2,types[i%types.length])&&put(cx2+1,cy2,types[(i+1)%types.length])}}
else while(placed<budget&&guard++<200)placed+=put(4+Math.floor(rand()*36),3+Math.floor(rand()*23),types[placed%types.length])?1:0;
if(c>=1&&r<=8)for(let i=0;i<3;i++){const x=6+Math.floor(rand()*30),y=5+Math.floor(rand()*18);if(tiles[y][x]==='.'&&tiles[y][x+1]==='.'&&!cleared.has(y*MW+x)&&!cleared.has(y*MW+x+1)){tiles[y][x]='A';tiles[y][x+1]='B'}}}
const map={tiles,seed:c*173+r*271+33,topo};mapCache.set(k,map);return map};
