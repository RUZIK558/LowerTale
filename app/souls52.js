'use strict';
// souls52 — Undertale-пакет: новые режимы души, карма, лучи, самонаводящиеся и
// возвращающиеся снаряды, сжатие рамки, побег, разговор по душам и бантер боссов,
// зависящий от маршрута. Загружается последним и наслаивается на боевые модули.

const SOUL_COLORS52={green:'#9fe6a8',yellow:'#ffd76a',purple:'#c99df0'};
const SOUL_HINTS52={green:'ЗЕЛЁНАЯ ДУША: стой в центре и блокируй стрелки клавишами ← ↑ ↓ →',yellow:'ЖЁЛТАЯ ДУША: двигайся ← → и стреляй X — выстрелы сбивают снаряды и ранят стража',purple:'ФИОЛЕТОВАЯ ДУША: перепрыгивай между нитями ↑ / ↓'};
const KR_BOSSES52=[20,23,27,29];
function soulPool52(c){const p=['red','blue','black'];if(c>=10)p.push('green','yellow');if(c>=20)p.push('purple');return p}
function lineY52(b,i){if(i===undefined)i=b.soulLine52||0;return b.box.y+b.box.h*(i+1)/4}

// --- Бантер стражей: спокойный путь (без убийств) и путь стали (с убийствами) ---
const BANTER52={
0:{calm:['КЛЮЧНИК: Замки держат не двери. Они держат людей внутри привычки.','КЛЮЧНИК: Ты идёшь за чужой посылкой. Это либо глупость, либо верность.','КЛЮЧНИК: Открой вокзал — и я сам сяду в твой поезд.'],steel:['КЛЮЧНИК: Я слышал, что случилось в других залах. Ключи дрожат в твоём кармане.','КЛЮЧНИК: Раньше я запирал двери от чужих. Теперь запираю от тебя.','КЛЮЧНИК: Каждый сломанный страж — это дверь, которую некому открыть.'],deep:'КЛЮЧНИК: Домой? Тогда зачем ты отпираешь всё, что встречаешь на пути?'},
1:{calm:['СТОРОЖ: Лес слушает тишину. Сегодня он слушает тебя.','СТОРОЖ: Корни помнят каждого, кто прошёл, не сломав ветки.','СТОРОЖ: Если Рин звал тебя — у неё были причины молчать потом.'],steel:['СТОРОЖ: Деревья вдоль твоего пути перестали шуметь. Они боятся.','СТОРОЖ: Ты приносишь топор в каждый лес и зовёшь это дорогой.','СТОРОЖ: Я останусь. Кто-то должен стоять между тобой и молодыми ростками.'],deep:'СТОРОЖ: Дом растёт не там, где тебя ждут, а там, где ты не сломал ничего живого.'},
2:{calm:['БАРОН ИНЕЙ: Холод — это честность. Он не притворяется тёплым.','БАРОН ИНЕЙ: Мой титул выгравирован на льду. Лёд тает — титул остаётся.','БАРОН ИНЕЙ: Отрази мои осколки, и я признаю, что весна имеет право прийти.'],steel:['БАРОН ИНЕЙ: Ты несёшь стужу похлеще моей. Я хотя бы не притворяюсь теплом.','БАРОН ИНЕЙ: Каждый твой шаг оставляет вымороженный след.','БАРОН ИНЕЙ: Я держу этот холод, чтобы он не встретился с твоим.'],deep:'БАРОН ИНЕЙ: Тепло дома не в печи, путник. Оно в тех, кто не замёрз, ожидая тебя.'},
4:{calm:['МАЭСТРО: Ты слышишь? Даже твои шаги попадают в такт, когда ты не спешишь.','МАЭСТРО: Зеркальный зал не обманывает. Он показывает тебя с двух сторон сразу.','МАЭСТРО: Собери ноты — и партитура дороги допишется сама.'],steel:['МАЭСТРО: В твоей партитуре появились паузы там, где были голоса.','МАЭСТРО: Я дирижирую молчанием. Ты приносишь его слишком много.','МАЭСТРО: Зеркала перестали тебя отражать. Они не уверены, кого показывать.'],deep:'МАЭСТРО: Дом — это мелодия, которую помнят без нот. Сыграй свою хотя бы раз до конца.'},
7:{calm:['СМОТРИТЕЛЬ: Пролёт держится не на балках. На тех, кто проверяет балки.','СМОТРИТЕЛЬ: Прыгай уверенно. Мост чувствует сомнение, как ветер.','СМОТРИТЕЛЬ: Четыре крепления — и я пропущу твой состав без осмотра.'],steel:['СМОТРИТЕЛЬ: Я видел, что осталось позади твоего пути. Балки вздрагивают.','СМОТРИТЕЛЬ: Мост помнит каждый сорвавшийся шаг. Твои он запомнит надолго.','СМОТРИТЕЛЬ: Я держу этот пролёт. Даже от тех, кто идёт за правдой.'],deep:'СМОТРИТЕЛЬ: Домой ведёт не мост, а берег, где тебе рады. Не сжигай мосты раньше времени.'},
9:{calm:['ЛОВЕЦ: Молния не бьёт дважды. Я — не молния, я лишь ловлю её.','ЛОВЕЦ: Пунктир — это завтрашний разряд. Научись читать завтра.','ЛОВЕЦ: Отрази четыре — и гроза запишет тебя в свои.'],steel:['ЛОВЕЦ: Гроза спрашивает, почему за тобой тянется гул. Что мне ей ответить?','ЛОВЕЦ: Я ловлю чужие разряды. Ты разбрасываешь свои.','ЛОВЕЦ: Небо темнеет не от туч. Оно смотрит, что ты сделал.'],deep:'ЛОВЕЦ: Дом — место, где гроза проходит стороной. Не неси её туда сам.'},
10:{calm:['ДОЗОРНЫЙ: Порядок — не клетка. Это расписание, по которому живут слабые.','ДОЗОРНЫЙ: Свет дозора не карает. Он предупреждает, как маяк.','ДОЗОРНЫЙ: Выдержи две чистые фазы — и твоя посылка пройдёт без вскрытия.'],steel:['ДОЗОРНЫЙ: В протоколах появились страницы о тебе. Они написаны красным.','ДОЗОРНЫЙ: Я охраняю порядок от хаоса. Сегодня хаос пришёл по расписанию.','ДОЗОРНЫЙ: Каждый убитый страж — это пост, который больше никто не заступит.'],deep:'ДОЗОРНЫЙ: Дом — единственный пост, который не сдают. Вернись туда целым.'},
11:{calm:['ПАСТЫРЬ: Стадо не гонят. Его зовут — и оно идёт.','ПАСТЫРЬ: Мои кольца защищают. Научись отличать защиту от угрозы.','ПАСТЫРЬ: Прими четыре импульса — и отары пропустят твой поезд.'],steel:['ПАСТЫРЬ: Отары шепчутся о пастухе без посоха, что прошёл перед тобой. Это был ты?','ПАСТЫРЬ: Я считаю своих по головам. Кто считает твоих?','ПАСТЫРЬ: Волк хотя бы ест, что берёт. Ты берёшь и оставляешь.'],deep:'ПАСТЫРЬ: Дом — это когда кто-то считает, вернулся ли ты. Не обесценивай этот счёт.'},
13:{calm:['АЗАР: Клинок слушается руку, которая знает, зачем поднята.','АЗАР: Парируй, не отступая. Отступающий проигрывает дважды.','АЗАР: Пять отражений — и мой клинок признает твою дорогу.'],steel:['АЗАР: Я вижу по стойке: ты уже решал споры последним ударом.','АЗАР: Мой клинок помнит каждого. Твой, похоже, забыл имена.','АЗАР: Дуэль — это разговор. Ты пришёл молчать чужими ртами.'],deep:'АЗАР: Дом — единственный поединок, где побеждают оба. Приходи туда без клинка.'},
14:{calm:['ЛОКОМОТИВ: ТОРМОЗНОЙ ПУТЬ КОРОЧЕ, ЧЕМ КАЖЕТСЯ. ДЕРЖИ БАШМАКИ БЛИЖЕ.','ЛОКОМОТИВ: Я БЫЛ РАСПИСАНИЕМ. ТЕПЕРЬ Я — ПРЕДУПРЕЖДЕНИЕ.','ЛОКОМОТИВ: ЧЕТЫРЕ БАШМАКА — И Я ОСТАНОВЛЮСЬ САМ, БЕЗ ЖЕРТВ.'],steel:['ЛОКОМОТИВ: ТЫ ИДЁШЬ КАК СОСТАВ БЕЗ ТОРМОЗОВ. Я ЗНАЮ, ЧЕМ ЭТО КОНЧАЕТСЯ.','ЛОКОМОТИВ: В МОИХ КОТЛАХ ГУДЯТ ИМЕНА ТЕХ, КОГО ТЫ ОСТАВИЛ НА ПУТЯХ.','ЛОКОМОТИВ: Я АВАРИЙНЫЙ. НО ДАЖЕ Я УМЕЮ ОСТАНАВЛИВАТЬСЯ.'],deep:'ЛОКОМОТИВ: ДОМ — КОНЕЧНАЯ, ГДЕ ТЕБЯ ЖДЁТ ПЕРРОН, А НЕ ТУПИК. НЕ ПРОЕЗЖАЙ ЕЁ.'},
17:{calm:['НЫРЯЛЬЩИК: Вода не сопротивляется. Она обтекает и побеждает.','НЫРЯЛЬЩИК: Воздух внизу — это время. Трать его на главное.','НЫРЯЛЬЩИК: Пять карманов воздуха — и глубина отпустит твой состав.'],steel:['НЫРЯЛЬЩИК: Вода донесла до меня отражения пустых платформ.','НЫРЯЛЬЩИК: Ты тонешь, путник. Просто ещё не заметил, в чём.','НЫРЯЛЬЩИК: Даже глубина поднимается от тебя наверх.'],deep:'НЫРЯЛЬЩИК: Дом — это берег. Запомни его, пока ныряешь за чужими тайнами.'},
19:{calm:['НУЛЬ: Полярность решает не ток, а тот, кто держит ключ. Держи V — и меняй мир.','НУЛЬ: Я чиню то, что сломали другие. Это и есть вся философия.','НУЛЬ: Четыре заряда — и станция снова даст свет твоему пути.'],steel:['НУЛЬ: Я нахожу твои следы по сгоревшим предохранителям на каждой станции.','НУЛЬ: Чинить после тебя — новая профессия. Спрос уже есть.','НУЛЬ: Ты ломаешь быстрее, чем я успеваю заваривать. Это гонка, которую проигрывают оба.'],deep:'НУЛЬ: Дом чинится изнутри, путник. Снаружи в нём меняют только замки.'},
20:{calm:['ДВОЙНИК: Я — запись поезда, который не пришёл. Кто запишет тебя?','ДВОЙНИК: Призрачные выстрелы бьют в твоё прошлое. Не стой в нём.','ДВОЙНИК: Собери четыре записи — и узнаешь, что Рин успела сказать до конца.'],steel:['ДВОЙНИК: Я повторяю маршрут. Твой маршрут я повторять отказываюсь.','ДВОЙНИК: В твоих окнах — пустые вагоны. Я лишь показываю, что вижу.','ДВОЙНИК: Между мной и тобой разница в одном: я знаю, что я — эхо.'],deep:'ДВОЙНИК: Дом — единственная запись, которую не стирают. Не превращайся в эхо сам.'},
23:{calm:['РЕГЕНТ: Века не командуют. Они ждут, кто осмелится командовать ими.','РЕГЕНТ: Отрази шесть приказов — и корона признает твой транзит.','РЕГЕНТ: Власть проверяется не силой, а тем, кого ты ею щадишь.'],steel:['РЕГЕНТ: Совет записал тебя в грозы сезона. Единогласно.','РЕГЕНТ: Я видел царства, которые шли твоим путём. Они закончились расписанием поездов на кладбище.','РЕГЕНТ: Корона тяжелеет, когда под ней пусто. Твоя уже гремит.'],deep:'РЕГЕНТ: Дом — единственное царство, где тебе не нужна корона. Вернись подданным самого себя.'},
27:{calm:['ЛЕВИАФАН: Море дышит раз в тысячу лет. Ты попал на выдох.','ЛЕВИАФАН: Рамка движется со мной. Удобно? Мне тоже нет.','ЛЕВИАФАН: Шесть вдохов — и глубина отпустит твой поезд до столицы.'],steel:['ЛЕВИАФАН: Я глотал корабли. Ты — первое, что тонет на суше.','ЛЕВИАФАН: Вода вокруг тебя стала тише. Даже море прислушивается к твоим шагам.','ЛЕВИАФАН: Я стар. Я видел, как уходят моря. Но такого шторма на ровном месте — не видел.'],deep:'ЛЕВИАФАН: Дом — это когда выдох. Запомни: вдох начинается там, где тебя ждут.'},
29:{calm:['АВТОМАТ: Я — якорь расписания. Последний узел, где решается, что прибудет в столицу.','АВТОМАТ: Семь подтверждений. Не для меня — для тебя. Чтобы решение было твоим.','АВТОМАТ: Посылка у цели. Вопрос один: что привёз её носитель.'],steel:['АВТОМАТ: Протокол гласил: пропустить пассажира. Протокол переписан: измерить его.','АВТОМАТ: Я считал вагоны. Я считаю и тех, кого ты не довёз.','АВТОМАТ: Столица ждала посылку. Она не ждала грозу вместо курьера.'],deep:'АВТОМАТ: Дом — последняя станция любого маршрута. Твоя ещё свободна. Успей купить обратный билет.'}
};
const WILD_BANTER52=['Тень придорожная щурится: ты проходишь, а ветка не качается.','Искра в балласте: дальше полигон, там спокойно.','Незнакомец у насыпи: расписание помнит всех. Даже тебя.'];
function banter52(b){if(!b||b.mini)return null;if(b.wild39)return WILD_BANTER52[(b.turn+(b.c||0))%WILD_BANTER52.length];const d=BANTER52[b.c];if(!d)return null;const arr=S.kills>0?d.steel:d.calm;return arr[Math.min(arr.length-1,Math.max(0,b.turn-1))]}

// --- Старт боя: стражи знают о твоём пути ---
const startBefore52=startBattle;
startBattle=function(c,mini=false){startBefore52(c,mini);const b=battle;if(!b)return;b.krPool=0;b.krTick=0;b.beams52=[];b.shots52=[];b.shotCD52=0;b.deep52=false;b.soulLine52=1;b.blocked52=0;if(!mini&&!b.wild39&&S.kills>0)b.message+=' '+(S.kills>=4?'Страж встречает тебя оружием: о твоём пути уже знают.':'Страж замечает пыль на твоих руках.');renderBattleControls()};

// --- Режим души на каждую ответную фазу ---
const beginDodgeBefore52=beginDodge;
beginDodge=function(){beginDodgeBefore52();const b=battle;if(!b)return;const pool=soulPool52(b.c);b.soulType43=pool[(b.turn+(b.soulOffset43||0))%pool.length];b.gravity=b.soulType43==='blue';b.mirror=b.soulType43==='black'||(!b.wild39&&b.c===4&&b.trust>=2);if(b.soulType43==='green'){b.soul.x=b.box.x+b.box.w/2;b.soul.y=b.box.y+b.box.h/2}if(b.soulType43==='yellow')b.soul.y=b.box.y+b.box.h-14;if(b.soulType43==='purple'){b.soulLine52=1;b.soul.y=b.box.y+b.box.h/2}b.shots52=[];b.shotCD52=0;b.banter=banter52(b);renderBattleControls()};

// --- Новые снаряды и лучи внутри паттернов ---
function arrow52(b,dir){const q=b.box,cx=q.x+q.w/2,cy=q.y+q.h/2,sp=settings.difficulty==='story'?85:settings.difficulty==='hard'?150:115;let x,y,vx=0,vy=0;if(dir==='right'){x=q.x-10;y=cy;vx=sp}else if(dir==='left'){x=q.x+q.w+10;y=cy;vx=-sp}else if(dir==='down'){x=cx;y=q.y-10;vy=sp}else{x=cx;y=q.y+q.h+10;vy=-sp}const p={x,y,vx,vy,r:6,color:'arrow',age:0,dir52:dir};if(b.bullets.length<230)b.bullets.push(p)}
function beam52(b){const q=b.box;b.beams52.push({v:true,x:clamp(b.soul.x+(b.c===29?-60:0)+(Math.random()*80-40),q.x+20,q.x+q.w-20),t:0,warn:settings.difficulty==='story'?1.15:.9,life:settings.difficulty==='hard'?.5:.38});if(b.c===29&&b.phase2)b.beams52.push({v:false,y:clamp(b.soul.y+(Math.random()*60-30),q.y+15,q.y+q.h-15),t:0,warn:1.1,life:.4})}
const spawnBefore52=spawnPattern;
spawnPattern=function(){spawnBefore52();const b=battle;if(!b||b.phase!=='dodge')return;const k=b.spawn,q=b.box;if(b.soulType43==='green'){if(k%2===0)arrow52(b,['right','left','down','up'][(Math.floor(k/2)+(b.patternShift43||0))%4]);return}if(b.c>=10&&k%4===2){const p={x:q.x+30+(k*97)%(q.w-60),y:q.y-12,vx:0,vy:70+b.c*2,r:5,color:'violet',age:0};if(b.bullets.length<230)b.bullets.push(p)}if(b.c>=7&&k%6===3){const fromLeft=k%12===3,p={x:fromLeft?q.x-10:q.x+q.w+10,y:q.y+30+(k*53)%(q.h-60),vx:fromLeft?150:-150,vy:0,r:5,color:'rose',age:0,boom52:true};if(b.bullets.length<230)b.bullets.push(p)}if(b.c>=17&&k%5===4)beam52(b)};

// --- Выстрел жёлтой души, блок зелёной, нити фиолетовой, побег, разговор ---
function shoot52(b){if(!b||b.phase!=='dodge'||b.shotCD52>0)return;b.shotCD52=.24;b.shots52.push({x:b.soul.x,y:b.soul.y-12});AudioEngine.sfx('move')}
function block52(b,dir){let best=null,bd=1e9;for(const p of b.bullets){if(p.dead||p.color!=='arrow'||p.dir52!==dir)continue;const d=Math.hypot(p.x-b.soul.x,p.y-b.soul.y);if(d<bd){bd=d;best=p}}if(best&&bd<78){best.dead=true;b.blocked52++;b.focus=Math.min(100,b.focus+8);floatText('БЛОК',b.soul.x,b.soul.y-24,'#9fe6a8');burst(b.soul.x,b.soul.y,'#9fe6a8',12);AudioEngine.sfx('ok');return true}return false}
function flee52(){const b=battle;if(!b||!(b.wild39||b.mini))return;const chance=b.turn>=8?1:.55+b.turn*.07;if(Math.random()<chance){battle=null;AudioEngine.battle=false;setBattleUI(false);if(typeof cooldown39!=='undefined')cooldown39=10;updateHUD();autosave();toast('Ты отступил. Встреча не засчитана — награды нет.');return}b.message='Не вышло оторваться!';beginDodge()}
// The escape action belongs to the same list used by both rendering and keyboard navigation.
const menuBefore52=menu39;
menu39=function(){const actions=menuBefore52();if(battle&&(battle.wild39||battle.mini))actions.push(['СБЕЖАТЬ · Q',flee52]);return actions};
function deepTalk52(){const b=battle;if(!b||b.trust<3||b.deep52)return;b.deep52=true;b.focus=100;S.hp=Math.min(S.maxhp,S.hp+8);const d=BANTER52[b.c];b.message=(b.wild39||b.mini||!d)?'Вы помолчали. Иногда молчание — тоже ответ. (+8 жизни, фокус восстановлен)':d.deep+' (+8 жизни, фокус восстановлен)';AudioEngine.sfx('save');updateHUD();beginDodge()}

const keyBefore52=battleKey;
battleKey=function(e){const b=battle;if(b&&!modalOpen()){
  if(b.phase==='dodge'){
    if(e.code==='KeyX'&&b.soulType43==='yellow'){shoot52(b);return}
    if(b.soulType43==='green'){const dir={ArrowRight:'right',KeyD:'right',ArrowLeft:'left',KeyA:'left',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'}[e.code];if(dir)block52(b,dir)}
    if(b.soulType43==='purple'){if(e.code==='ArrowDown'||e.code==='KeyS'){b.soulLine52=clamp((b.soulLine52||0)+1,0,2);AudioEngine.sfx('move')}if(e.code==='ArrowUp'||e.code==='KeyW'){b.soulLine52=clamp((b.soulLine52||0)-1,0,2);AudioEngine.sfx('move')}}
  }
  if(b.phase==='menu'&&e.code==='KeyQ'&&(b.wild39||b.mini)){flee52();return}
  if(b.phase==='act'&&e.code==='KeyT'&&b.trust>=3&&!b.deep52){deepTalk52();return}}
  keyBefore52(e)};

// --- Карма вместо мгновенного урона у поздних стражей ---
const hurtBefore52=battleHurt;
battleHurt=function(){const b=battle;if(!b||b.inv>0||b.dashT>0)return;if(KR_BOSSES52.includes(b.c)&&!b.wild39&&!b.mini){const before=S.hp;hurtBefore52();if(battle!==b)return;const dealt=before-S.hp;if(dealt>1){S.hp=before-1;b.krPool=(b.krPool||0)+dealt*2;floatText('KARMA +'+dealt*2,b.soul.x,b.soul.y-32,'#c99df0');updateHUD()}return}hurtBefore52()};

// --- Обновление: режимы душ, самонаведение, бумеранги, лучи, карма, сжатие рамки ---
const updateBefore52=updateBattle;
updateBattle=function(dt){const b=battle,live=b&&b.phase==='dodge'&&!modalOpen()&&!dialogue&&!document.hidden;
  if(live){const mode=b.soulType43;if(mode==='green')keys={};else if(mode==='yellow'||mode==='purple')keys={ArrowLeft:keys.ArrowLeft,ArrowRight:keys.ArrowRight,KeyA:keys.KeyA,KeyD:keys.KeyD,ShiftLeft:keys.ShiftLeft,ShiftRight:keys.ShiftRight}}
  updateBefore52(dt);
  if(!battle||battle!==b||!live)return;const mode=b.soulType43,q=b.box;
  if(mode==='green'){b.soul.x=q.x+q.w/2;b.soul.y=q.y+q.h/2}
  if(mode==='purple'){const ly=lineY52(b);b.soul.y+=(ly-b.soul.y)*Math.min(1,dt*14);b.soul.y=clamp(b.soul.y,q.y+7,q.y+q.h-7)}
  if(mode==='yellow'){b.soul.y=q.y+q.h-14;b.shotCD52=Math.max(0,b.shotCD52-dt);for(const s of b.shots52){s.y-=340*dt;for(const p of b.bullets)if(!p.dead&&!['gold','green','arrow'].includes(p.color)&&Math.hypot(p.x-s.x,p.y-s.y)<p.r+8){p.dead=true;s.dead=true;b.focus=Math.min(100,b.focus+4);floatText('СБИТО',s.x,s.y,'#ffd76a');break}if(!s.dead&&s.y<q.y+5){s.dead=true;b.hp=Math.max(1,b.hp-2);b.hitFlash=.15;floatText('-2',480,125,'#ffd76a')}}b.shots52=b.shots52.filter(s=>!s.dead)}
  for(const p of b.bullets){
    if(!p.dead&&p.color==='violet'){const a=Math.atan2(b.soul.y-p.y,b.soul.x-p.x),sp=Math.hypot(p.vx,p.vy),cur=Math.atan2(p.vy,p.vx);let d=a-cur;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const n=cur+clamp(d,-1.7*dt,1.7*dt);p.vx=Math.cos(n)*sp;p.vy=Math.sin(n)*sp}
    if(!p.dead&&p.boom52&&!p.back52&&p.age>.85){p.vx*=-1.15;p.vy*=-1.15;p.back52=true}
    if(!p.dead&&['arrow','violet','rose'].includes(p.color)&&p.age>.18&&b.inv<=0&&Math.hypot(p.x-b.soul.x,p.y-b.soul.y)<p.r+5){p.dead=true;battleHurt();if(!battle)return}}
  for(const m of b.beams52||[]){m.t+=dt;if(m.t>m.warn&&m.t<m.warn+m.life){const inside=m.v?Math.abs(b.soul.x-m.x)<10:Math.abs(b.soul.y-m.y)<10;if(inside&&b.inv<=0){battleHurt();if(!battle)return}}}
  b.beams52=(b.beams52||[]).filter(m=>m.t<m.warn+m.life+.15);
  if(b.krPool>0&&S.hp>1){b.krTick=(b.krTick||0)+dt;while(b.krTick>.32&&b.krPool>0&&S.hp>1){b.krTick-=.32;b.krPool--;S.hp=Math.max(1,S.hp-1);updateHUD()}}
  if(b.c===29&&b.phase2&&!b.mini&&!b.wild39){const f=1-clamp(b.t/Math.max(1,battleDuration(b)),0,1)*.38;b.box.w=520*f;b.box.h=175*f;b.box.x=480-b.box.w/2;b.box.y=252+(175-b.box.h)/2;b.soul.x=clamp(b.soul.x,b.box.x+7,b.box.x+b.box.w-7);b.soul.y=clamp(b.soul.y,b.box.y+7,b.box.y+b.box.h-7)}
};

// --- Подсказки в интерфейсе и кнопки побега / разговора ---
const renderBefore52=renderBattleControls;
renderBattleControls=function(){renderBefore52();const b=battle;if(!b)return;const note=battleControls.querySelector('.battle-note');
  if(b.phase==='dodge'&&note&&SOUL_HINTS52[b.soulType43])note.textContent=SOUL_HINTS52[b.soulType43]+' · '+note.textContent;
  if(b.phase==='menu'){
    if(note&&KR_BOSSES52.includes(b.c)&&!b.wild39&&!b.mini)note.textContent+=' KARMA: часть урона действует ядом и не убивает до конца.';
    if(!b.wild39&&!b.mini&&b.trust>=3&&!b.deep52&&note)note.textContent+=' В разговоре (T) — вопрос о дороге домой.'}
  if(b.phase==='act'&&b.trust>=3&&!b.deep52){const t=document.createElement('button');t.textContent='Поговорить по душам · T';t.onclick=()=>{AudioEngine.sfx('ok');deepTalk52()};battleControls.append(t)}};

// --- Отрисовка новых объектов ---
const drawBefore52=drawBattle;
drawBattle=function(t){drawBefore52(t);const b=battle;if(!b)return;const q=b.box;
  if(b.phase==='dodge'){
    ctx.save();ctx.beginPath();ctx.rect(q.x+1,q.y+1,q.w-2,q.h-2);ctx.clip();
    if(b.soulType43==='purple'){ctx.strokeStyle='#c99df055';ctx.lineWidth=2;for(let i=0;i<3;i++){const y=lineY52(b,i);ctx.beginPath();ctx.moveTo(q.x+2,y);ctx.lineTo(q.x+q.w-2,y);ctx.stroke()}}
    for(const m of b.beams52||[]){const active=m.t>m.warn;ctx.fillStyle=active?'#ffffffd9':'#ffd76a59';const w=active?15:4;if(m.v)ctx.fillRect(m.x-w/2,q.y,w,q.h);else ctx.fillRect(q.x,m.y-w/2,q.w,w)}
    for(const p of b.bullets){
      if(p.color==='arrow'){const a=Math.atan2(q.y+q.h/2-p.y,q.x+q.w/2-p.x);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);ctx.fillStyle='#ffb3a7';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-6,-7);ctx.lineTo(-6,7);ctx.fill();ctx.restore()}
      else if(p.color==='violet'){ctx.fillStyle='#c99df0';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
      else if(p.color==='rose'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.age*5);ctx.fillStyle='#f0a8c0';ctx.fillRect(-p.r,-p.r,p.r*2,p.r*2);ctx.restore()}}
    ctx.fillStyle='#ffd76a';for(const s of b.shots52||[])ctx.fillRect(s.x-2,s.y-7,4,11);
    if(b.soulType43==='green'){ctx.strokeStyle='#9fe6a8aa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.soul.x,b.soul.y,27+Math.sin(t/220)*2,0,Math.PI*2);ctx.stroke()}
    if(SOUL_COLORS52[b.soulType43]&&(b.inv<=0||Math.floor(t/70)%2))drawHeart(b.soul.x,b.soul.y,2,SOUL_COLORS52[b.soulType43]);
    ctx.restore();
    if(b.krPool>0){ctx.font='12px "IBM Plex Mono"';ctx.fillStyle='#c99df0';ctx.textAlign='right';ctx.fillText('KARMA +'+Math.ceil(b.krPool),q.x+q.w,q.y+q.h+34);ctx.textAlign='left'}}
  if(b.banter&&b.phase!=='intro'){ctx.font='italic 13px "IBM Plex Mono","LT Symbols"';ctx.fillStyle=S.kills>0?'#e0a8a8':'#a8c8e0';ctx.textAlign='center';ctx.fillText(b.banter,480,50);ctx.textAlign='left'}};
