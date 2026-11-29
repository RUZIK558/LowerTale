'use strict';
/* Маршрут — живая память пути.
   Счётчики kills/spared/helped/memories читаются по ходу игры, а не только
   в финале: мир возвращает игроку его выбор в журнале, после боссов и в вагоне. */

const ROUTE_ENDINGS = {
  sea:      { name: 'Общий подъём' },
  rails:    { name: 'Частичный мост' },
  fracture: { name: 'Раскол' },
  break:    { name: 'Обрыв' },
  open:     { name: 'Свободный подъём' },
  train:    { name: 'Эвакуация поездом' },
  anchor:   { name: 'Регулируемый якорь' }
};

function routeStats(S) {
  if (!S) return null;
  const helped = Object.keys(S.helped || {}).length;
  const proof = Array.from({ length: 30 }, (_, c) =>
    !!(S.memories && S.memories[keyRoom(c, 7)] && S.memories[keyRoom(c, 8)])
  ).filter(Boolean).length;
  return { kills: S.kills || 0, spared: S.spared || 0, helped, proof };
}

function routeTier(S) {
  const s = routeStats(S);
  if (!s) return { id: 'none', name: 'Без следа' };
  if (s.kills === 0) {
    return (s.spared + s.helped === 0) ? { id: 'start', name: 'Начало пути' } : { id: 'mercy', name: 'Путь без удара' };
  }
  if (s.kills <= 3) return { id: 'careful', name: 'Осторожный путь' };
  return { id: 'silent', name: 'Путь тишины' };
}

function routeLine(S) {
  const s = routeStats(S);
  if (!s) return '';
  switch (routeTier(S).id) {
    case 'start':   return 'Поезд ещё не знает, кем ты станешь.';
    case 'mercy':   return s.spared >= 1 ? 'Ни один голос не оборвался на твоём пути.' : 'Дорога пока обходится без последнего удара.';
    case 'careful': return 'За тобой остаётся след тишины — пока короткий, но заметный.';
    case 'silent':  return 'Мир уже сбивается со счёта твоих тихих остановок.';
    default:        return '';
  }
}

function routeReachable(S) {
  /* Те же пороги, что и у финала, чтобы игрок видел цель заранее. */
  if (S && S.bosses && S.bosses[27] === 'kill') return 'break';
  const s = routeStats(S);
  if (!s) return 'fracture';
  const rin = !(S.bosses && S.bosses[27] === 'kill');
  if (s.helped >= 18 && s.proof >= 15 && s.kills === 0 && rin) return 'sea';
  if (s.helped >= 10 && s.proof >= 8 && s.kills <= 3 && rin) return 'rails';
  return 'fracture';
}

function routeJournal(S) {
  const s = routeStats(S);
  if (!s) return '';
  const t = routeTier(S);
  const reach = routeReachable(S);
  const endName = (ROUTE_ENDINGS[reach] || {}).name || reach;
  let html = '<div class="entry"><strong>Маршрут · ' + esc(t.name) + '</strong>'
    + '<p>' + esc(routeLine(S)) + '</p>'
    + '<p class="muted">Местных сетей ' + s.helped + '/30 · Полных документов ' + s.proof
    + '/30 · Основных убийств ' + s.kills + ' · Мирных встреч ' + s.spared + '/16.</p>'
    + '<p class="muted">Сейчас достижим финал: ' + esc(endName) + '. Выборы меняют этот порог, а не оценку.</p></div>';
  return html;
}
