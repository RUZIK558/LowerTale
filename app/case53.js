'use strict';
// Дело дополняет существующий сюжет, не раскрывая сведения до их получения.
const enterRoomBefore53=enterRoom;
enterRoom=function(c,r,entry='start'){
 const seen=S&&S.visited[keyRoom(c,r)];enterRoomBefore53(c,r,entry);
 // Scene encounters already present their story on interaction; don't repeat it on entry.
 // Keep the local clue for contour chapters, but skip generic corridor interruptions.
 if(seen||r<1||r>6||dialogue||!CHAPTERS[c].contour)return;
 say([CHAPTERS[c].beats[r-1][1]]);
};
function caseFileHTML53(S){const rows=[];let clues=0;
for(let c=0;c<=S.maxChapter&&c<30;c++){const ch=CHAPTERS[c];if(S.midpoints[c]||S.bosses[c]){clues++;rows.push('<p><strong>Глава '+String(c+1).padStart(2,'0')+' · '+esc(ch.title)+':</strong> '+esc(ch.reveal)+'</p>')}}
const suspects=[];for(const c of Object.keys(BOSS_RULES||{}).map(Number)){if(c>S.maxChapter)break;const ch=CHAPTERS[c],st=S.bosses[c];if(!ch.hasBoss&&(!st||!S.bypass45?.[c]))continue;const name=ch.hasBoss?ch.boss:'Страж развилки';suspects.push('<p><strong>'+esc(name)+'</strong> — '+esc(ch.zone)+': '+(st==='spare'?'пощажен':st==='kill'?'убит':st?'встреча завершена':'встреча впереди')+'</p>')}
const tier=typeof routeTier==='function'?routeTier(S):{id:'start'},status={start:'Дело открыто. Собирай свидетельства по пути.',mercy:'Пока на этом пути удалось избежать смертей.',careful:'В деле есть и мирные встречи, и погибшие.',silent:'За расследованием тянется тяжёлый след потерь.'}[tier.id]||'';
return '<div class="entry"><strong>ДЕЛО О ПОСЛЕДНЕЙ ПОСЫЛКЕ · '+clues+' записей</strong>'+(rows.length?rows.join(''):'<p>Пока пусто. Исследуй районы и собирай свидетельства.</p>')+'</div><div class="entry"><strong>Участники встреч</strong>'+(suspects.length?suspects.join(''):'<p>Список составляется.</p>')+'</div><div class="entry"><strong>Статус дела</strong><p>'+esc(status)+'</p></div>'}
const openJournalBefore53=openJournal;
openJournal=function(c){openJournalBefore53(c);const body=$('panel-body');if(body&&S)body.insertAdjacentHTML('beforeend',caseFileHTML53(S))};
