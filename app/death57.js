'use strict';
// A defeat must never overwrite the checkpoint before the player chooses.
let deathPending57=false;
const writeBefore57=writeSlot;
writeSlot=function(slot='auto'){return deathPending57?true:writeBefore57(slot)};
const closeBefore57=closeModal;
closeModal=function(){if(!deathPending57)closeBefore57()};
$('panel-close').onclick=()=>closeModal();

function lastSave57(){
  if(!S)return null;
  normaliseHints(S);
  const slots=[['auto','Автосохранение'],[1,'Слот 1'],[2,'Слот 2'],[3,'Слот 3'],['final','Перед финалом'],['battle','Перед боем']];
  return slots.map(([slot,label])=>({slot,label,save:readSlot(slot)}))
    .filter(x=>x.save&&x.save.hp>0&&x.save.runId===S.runId)
    .sort((a,b)=>(Number(b.save.saved)||0)-(Number(a.save.saved)||0))[0]||null;
}
function showDeath57(){
  if(!S||deathPending57)return;
  const c=S.chapter, tea=battle?battle.oldTea:S.tea, last=lastSave57();
  deathPending57=true;
  resetTransient();mode='death';
  const note=last?'Последнее сохранение: '+esc(last.label)+' · глава '+(last.save.chapter+1)+'. Несохранённый прогресс будет потерян.':'Подходящее сохранение этого прохождения не найдено.';
  openModal('ПОРАЖЕНИЕ','Вы умерли','<p>Здоровье закончилось. Выберите, что делать дальше.</p><p>'+note+'</p><p>Начало главы восстановит здоровье и вернёт к поезду, сохранив текущие решения и прогресс. Выход в главное меню не перезапишет сохранение.</p>');
  $('panel-close').hidden=true;
  setActions([
    ['Загрузить последнее сохранение',()=>{
      const save=last&&readSlot(last.slot);
      if(!save||save.hp<=0||save.runId!==S.runId){showDeathMessage57('Сохранение недоступно. Выберите другой вариант.');return}
      deathPending57=false;$('panel-close').hidden=false;
      if(!loadSlot(last.slot)){deathPending57=true;$('panel-close').hidden=true;showDeathMessage57('Не удалось загрузить сохранение. Выберите другой вариант.')}
    },last?'primary':''],
    ['Продолжить с начала главы',()=>{
      S.hp=S.maxhp;S.tea=Math.max(Number.isFinite(tea)?tea:0,2);
      deathPending57=false;$('panel-close').hidden=false;mode='world';closeModal();enterRoom(c,0);
    },last?'':'primary'],
    ['В главное меню',()=>{
      resetTransient();S=null;mode='title';deathPending57=false;$('panel-close').hidden=false;closeModal();
      $('title').classList.remove('hidden');$('game').classList.add('hidden');updateTitle();
    }]
  ]);
  const buttons=$('panel-actions').querySelectorAll('button');
  if(!last)buttons[0].disabled=true;
  (last?buttons[0]:buttons[1]).focus();
}
function showDeathMessage57(message){const p=document.createElement('p');p.textContent=message;$('panel-body').append(p)}
const loseBefore57=loseBattle;
loseBattle=function(){if(S&&battle&&S.hp<=0)showDeath57();else loseBefore57()};
