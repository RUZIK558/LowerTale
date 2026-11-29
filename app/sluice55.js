'use strict';
// The old automatic tide was just a wait timer. Water is now controlled by the player.
const SLUICE_NAMES55=['Впуск','Насос','Перелив','Слив'];
const SLUICE_PLANS55=[3,5,6,9,10,12,7,11,13,14];
function sluiceToggle55(bits,i){return bits^(1<<i)^(i<3?1<<(i+1):0)}
function sluiceTarget55(c){let bits=0,plan=SLUICE_PLANS55[c%SLUICE_PLANS55.length];for(let i=0;i<4;i++)if(plan&(1<<i))bits=sluiceToggle55(bits,i);return bits}
function sluiceState55(){if(!S.sluice55||typeof S.sluice55!=='object'||Array.isArray(S.sluice55))S.sluice55={};const k=keyRoom(),n=S.sluice55[k];if(!Number.isInteger(n)||n<0||n>15)S.sluice55[k]=0;return S.sluice55[k]}
function sluiceHint55(bits,target){for(let count=1;count<=4;count++)for(let mask=1;mask<16;mask++){if(((mask&1)>0)+((mask&2)>0)+((mask&4)>0)+((mask&8)>0)!==count)continue;let n=bits;for(let i=0;i<4;i++)if(mask&(1<<i))n=sluiceToggle55(n,i);if(n===target)return SLUICE_NAMES55[Math.log2(mask&-mask)]}return null}
const mechanicBefore55=mechanic;
mechanic=function(c=S.chapter,r=S.room){if(CHAPTERS[c]?.contour&&r===6)return'sluice55';return mechanicBefore55(c,r)};
const worldTextBefore55=worldMechanicText;
worldMechanicText=function(){if(mechanic()==='sluice55'&&!S.unlocked[keyRoom()])return 'Настрой шлюзы: рычаг меняет свой клапан и следующий.';return worldTextBefore55()};
function renderSluice55(message=''){
 const bits=sluiceState55(),target=sluiceTarget55(S.chapter),body=$('panel-body');
 body.innerHTML='<p class="u-story">Рин оставила здесь схему водяного узла. Направь поток в обход закрытого участка, чтобы открыть контакт.</p><p class="c-rules">Каждый рычаг переключает свой клапан и следующий справа. Последний переключает только себя. Совмести состояние каждого клапана с планом.</p><div id="sluice55" class="sluice55" aria-label="Клапаны шлюза"></div><p class="hint-box" id="sluice55-message" role="status"></p>';
 $('sluice55-message').textContent=message||'Открыто и закрыто показаны словами; ограничений по времени нет.';
 const row=$('sluice55');SLUICE_NAMES55.forEach((name,i)=>{
  const now=!!(bits&(1<<i)),goal=!!(target&(1<<i)),card=document.createElement('div');card.className='sluice55-card'+(now===goal?' match':'');
  const title=document.createElement('strong');title.textContent=(i+1)+' · '+name;
  const detail=document.createElement('p');detail.textContent='Сейчас: '+(now?'открыт':'закрыт')+' · План: '+(goal?'открыт':'закрыт');
  const button=document.createElement('button');button.type='button';button.textContent='Переключить';button.setAttribute('aria-label','Переключить '+name+(i<3?' и '+SLUICE_NAMES55[i+1]:''));
  button.onclick=()=>{let n=sluiceToggle55(sluiceState55(),i);S.sluice55[keyRoom()]=n;autosave();if(n===target){delete S.sluice55[keyRoom()];closeModal();unlockWorld();toast('Шлюзы настроены. Контакт открыт.');autosave();return}renderSluice55();$('sluice55').querySelectorAll('button')[i]?.focus()};
  card.append(title,detail,button);row.append(card);
 });
 setActions([['Подсказка',()=>{let next=sluiceHint55(sluiceState55(),target);S.hintCount=(S.hintCount||0)+1;autosave();renderSluice55(next?'Попробуй переключить: '+next+'.':'План уже выполнен.')}],['Сбросить',()=>{S.sluice55[keyRoom()]=0;autosave();renderSluice55('Все клапаны закрыты.') }],['Вернуться',closeModal]]);
}
function openSluice55(){openModal('УЗЕЛ ВОДЫ','Ручное управление шлюзами','');renderSluice55()}
const interactBefore55=interact;
interact=function(id){if(S&&mode==='world'&&!dialogue&&!puzzle&&!battle&&!modalOpen()&&id==='lever'&&mechanic()==='sluice55'&&!S.unlocked[keyRoom()]){openSluice55();return}interactBefore55(id)};
const hintBefore55=currentHint;
currentHint=function(){if(S&&!battle&&!puzzle&&!mission&&mechanic()==='sluice55'&&!S.unlocked[keyRoom()])return hintEntity('lever','Подойди к жёлтой стойке и нажми Z. Настрой клапаны по плану: каждый рычаг переключает свой клапан и следующий справа.');return hintBefore55()};
