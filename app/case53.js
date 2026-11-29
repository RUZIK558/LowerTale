'use strict';
// Дело дополняет существующий сюжет, не раскрывая сведения до их получения.
function roomIntro53(c,r){
 const ch=CHAPTERS[c],room=ch.rooms[r],n=String(c+1).padStart(2,'0'),v=(c*7+r*3)%4;
 if(r>=1&&r<=6){
  const lead=['КЛЁПКА: «'+room+'». У каждого места есть своя история.','ЭРН: «'+room+'». Не спеши — здесь важна каждая деталь.','КЛЁПКА: «'+room+'». Поговорим с людьми, прежде чем делать выводы.','ДЕЛО №'+n+': осмотр точки «'+room+'».'][v];
  return lead+' '+ch.beats[r-1][1];
 }
 if(r===7||r===8)return ['КЛЁПКА: Боковой путь — «'+room+'». Здесь могут знать то, чего нет в расписании.','ЭРН: «'+room+'». Выслушай местных, прежде чем принимать решение.','КЛЁПКА: В «'+room+'» могут остаться следы, которые легко пропустить.','ДЕЛО №'+n+': дополнительная проверка точки «'+room+'».'][v];
 if(r===9)return ['КЛЁПКА: Экипаж остановился здесь. Загляни к ним, если будет время.','ЭРН: Здесь можно перевести дух и поговорить с экипажем.','КЛЁПКА: У каждого в поезде есть своя версия происходящего.','ДЕЛО №'+n+': встреча с экипажем. Необязательная остановка.'][v];
 if(r===10)return ['ЭРН: Впереди завершение этой истории. Отдохни и сохранись.','КЛЁПКА: Последняя остановка. Собери мысли, прежде чем идти дальше.','ЭРН: Здесь есть время подготовиться к следующему разговору.','ДЕЛО №'+n+': подготовка к завершению главы.'][v];
 if(r===11){const task=ch.contour?'шесть основных контуров':'шесть основных сцен';return ch.hasBoss?'КЛЁПКА: Впереди — '+ch.boss+'. Мы прошли долгий путь, чтобы добраться до этой встречи.':'ЭРН: Здесь завершается история района. Сначала закончи '+task+'.';}
 return null;
}
const enterRoomBefore53=enterRoom;
enterRoom=function(c,r,entry='start'){const seen=S&&S.visited[keyRoom(c,r)];enterRoomBefore53(c,r,entry);if(seen||r<1||r>11||dialogue)return;const line=roomIntro53(c,r);if(line)say([line])};
function caseFileHTML53(S){const rows=[];let clues=0;
for(let c=0;c<=S.maxChapter&&c<30;c++){const ch=CHAPTERS[c];if(S.midpoints[c]||S.bosses[c]){clues++;rows.push('<p><strong>Глава '+String(c+1).padStart(2,'0')+' · '+esc(ch.title)+':</strong> '+esc(ch.reveal)+'</p>')}}
const suspects=[];for(const c of Object.keys(BOSS_RULES||{}).map(Number)){if(c>S.maxChapter)break;const ch=CHAPTERS[c],st=S.bosses[c];if(!ch.hasBoss&&(!st||!S.bypass45?.[c]))continue;const name=ch.hasBoss?ch.boss:'Страж развилки';suspects.push('<p><strong>'+esc(name)+'</strong> — '+esc(ch.zone)+': '+(st==='spare'?'пощажен':st==='kill'?'убит':st?'встреча завершена':'встреча впереди')+'</p>')}
const tier=typeof routeTier==='function'?routeTier(S):{id:'start'},status={start:'Дело открыто. Собирай свидетельства по пути.',mercy:'Пока на этом пути удалось избежать смертей.',careful:'В деле есть и мирные встречи, и погибшие.',silent:'За расследованием тянется тяжёлый след потерь.'}[tier.id]||'';
return '<div class="entry"><strong>ДЕЛО О ПОСЛЕДНЕЙ ПОСЫЛКЕ · '+clues+' записей</strong>'+(rows.length?rows.join(''):'<p>Пока пусто. Исследуй районы и собирай свидетельства.</p>')+'</div><div class="entry"><strong>Участники встреч</strong>'+(suspects.length?suspects.join(''):'<p>Список составляется.</p>')+'</div><div class="entry"><strong>Статус дела</strong><p>'+esc(status)+'</p></div>'}
const openJournalBefore53=openJournal;
openJournal=function(c){openJournalBefore53(c);const body=$('panel-body');if(body&&S)body.insertAdjacentHTML('beforeend',caseFileHTML53(S))};
