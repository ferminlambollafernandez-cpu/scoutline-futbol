/* Catálogo estático. Los datos se cargan desde la misma carpeta. */
const $ = id => document.getElementById(id);
const groups = {
  technical: 'Técnicos', physical: 'Físicos', mental: 'Mentales', goalkeeping: 'Portería'
};
const labels = {
  pace:'Ritmo', shooting:'Tiro', passing:'Pase', dribbling:'Regate',
  defending:'Defensa', physical:'Físico'
};
let players = [];
const level = n => n >= 85 ? 'high' : n >= 70 ? 'mid' : 'low';
const normalize = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};
// Silueta local para perfiles sin fotografía autorizada.
function portrait() {
  const box = el('div', 'portrait');
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<svg viewBox="0 0 100 100" fill="currentColor"><circle cx="50" cy="29" r="17"/><path d="M15 100V87c0-18 13-30 35-30s35 12 35 30v13z"/></svg>';
  return box;
}
function age(date) {
  const [y,m,d] = date.split('-').map(Number);
  const now = new Date();
  return now.getFullYear() - y - (now.getMonth()+1 < m || (now.getMonth()+1 === m && now.getDate() < d) ? 1 : 0);
}
function card(p) {
  const button = el('button', 'card');
  button.type = 'button';
  button.setAttribute('aria-label', 'Abrir ficha de ' + p.name);
  const top = el('div','card-top');
  const rating = el('span','rating ' + level(p.ovr),p.ovr);
  rating.append(el('small','','OVR'));
  top.append(rating, el('span','position',p.position));
  button.append(top, portrait(), el('h3','',p.name), el('p','club',p.club + ' · ' + p.nationality));
  button.append(el('span','badge' + (p.outsideFC ? '' : ' neutral'),
    p.outsideFC === true ? 'Fuera de FC*' : p.outsideFC === false ? 'En FC' : 'FC sin verificar'));
  button.append(el('span','club',p.league || 'Liga sin indicar'));
  const metrics = el('div','metrics');
  Object.entries(labels).forEach(([key,label]) => {
    const row = el('span','metric');
    row.append(el('span','',label), el('b',level(p.stats[key]),p.stats[key]));
    metrics.append(row);
  });
  const bottom = el('div','card-bottom','POT ');
  bottom.append(el('b',level(p.pot),p.pot), el('span','','Ver ficha ↗'));
  button.append(metrics,bottom);
  button.addEventListener('click', () => showDetail(p));
  return button;
}
function showDetail(p) {
  const content = $('detail-content');
  content.replaceChildren();
  const header = el('div','detail-header');
  const title = el('div');
  title.append(el('p','eyebrow',p.position + ' · ' + (p.role || 'FICHA DE JUGADOR')));
  const h = el('h2','',p.name); h.id = 'detail-title';
  title.append(h,el('p','club',p.club + ' · ' + p.nationality));
  header.append(portrait(),title);
  const facts = el('div','facts');
  ['OVR ' + p.ovr,'POT ' + p.pot,p.birthDate ? age(p.birthDate) + ' años' : 'Edad sin dato',
    p.heightCm ? p.heightCm + ' cm' : 'Altura sin dato',p.foot ? 'Pie ' + p.foot : 'Pie sin dato',
    p.league || 'Liga sin indicar'].forEach(t => facts.append(el('span','',t)));
  content.append(header,facts,el('p','detail-note',p.outsideFC === true
    ? 'Fuera de FC*: candidato editorial sin presencia localizada en la consulta de FC 27. Estado pendiente de verificación exhaustiva.'
    : p.outsideFC === false ? 'Presencia en FC 27 documentada. Las puntuaciones de esta web son estimaciones editoriales.'
    : 'Presencia en FC 27 sin verificar. Las puntuaciones de esta web son estimaciones editoriales.'));
  if (p.source && /^https:\/\//.test(p.source)) {
    const link = el('a','detail-source','Consultar fuente del perfil ↗');
    link.href = p.source; link.target = '_blank'; link.rel = 'noopener noreferrer';
    content.append(link);
  }
  if (p.fcSource && /^https:\/\//.test(p.fcSource)) {
    const link = el('a','detail-source',' · Ficha oficial en FC 27 ↗');
    link.href = p.fcSource; link.target = '_blank'; link.rel = 'noopener noreferrer';
    content.append(link);
  }
  Object.entries(groups).forEach(([key,label]) => {
    const values = p.attributes[key];
    if (!values || !Object.keys(values).length) return;
    const section = el('section','detail-group');
    section.append(el('h3','',label));
    Object.entries(values).forEach(([name,value]) => {
      const row = el('div','bar-row');
      const track = el('div','track');
      const fill = el('div','fill ' + level(value));
      fill.style.width = value + '%';
      track.append(fill);
      row.append(el('span','',name),track,el('b','score ' + level(value),value));
      section.append(row);
    });
    content.append(section);
  });
  $('detail').showModal();
}
function bound(id, fallback) {
  const value = $(id).valueAsNumber;
  return Number.isFinite(value) ? Math.max(0,Math.min(99,value)) : fallback;
}
function render() {
  const query = normalize($('search').value.trim());
  const pos = $('position').value;
  const league = $('league').value;
  const result = players.filter(p =>
    (!query || normalize([p.name,p.club,p.nationality].join(' ')).includes(query)) &&
    (!pos || p.position === pos) &&
    (!league || p.league === league) &&
    (!$('only-outside').checked || p.outsideFC === true) &&
    p.ovr >= bound('ovr-min',0) && p.ovr <= bound('ovr-max',99) &&
    p.pot >= bound('pot-min',0) && p.pot <= bound('pot-max',99)
  );
  const sort = $('sort').value;
  result.sort((a,b) => sort === 'name' ? a.name.localeCompare(b.name,'es') :
    b[sort] - a[sort] || a.name.localeCompare(b.name,'es'));
  $('count').textContent = result.length + ' de ' + players.length + ' jugadores';
  $('players').replaceChildren(...(result.length ? result.map(card) :
    [el('p','empty','No hay jugadores que coincidan. Prueba a cambiar los filtros.')]));
}
['search','position','league','ovr-min','ovr-max','pot-min','pot-max','only-outside','sort'].forEach(id => {
  $(id).addEventListener('input',render);
});
$('reset').addEventListener('click', () => {
  $('search').value = ''; $('position').value = ''; $('league').value = ''; $('only-outside').checked = false;
  ['ovr-min','pot-min'].forEach(id => $(id).value = 0);
  ['ovr-max','pot-max'].forEach(id => $(id).value = 99);
  $('sort').value = 'ovr'; render();
});
$('close').addEventListener('click', () => $('detail').close());
$('detail').addEventListener('click', e => {
  if (e.target === $('detail')) {
    const r = $('detail').getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) $('detail').close();
  }
});
// fetch requiere HTTP. GitHub Pages sirve el archivo desde la misma ruta.
fetch('./players.json?v=2', {cache:'no-store'}).then(response => {
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}).then(data => {
  if (!Array.isArray(data)) throw new Error('Formato inválido');
  players = data;
  // Las ligas se obtienen del JSON para admitir nuevas competiciones.
  [...new Set(players.map(p => p.league).filter(Boolean))].sort((a,b) => a.localeCompare(b,'es')).forEach(league => {
    const option = el('option','',league); option.value = league; $('league').append(option);
  });
  $('total').textContent = players.length;
  $('outside').textContent = players.filter(p => p.outsideFC === true).length;
  render();
}).catch(() => {
  $('count').textContent = 'No se pudo cargar players.json. Comprueba el archivo y abre la web mediante un servidor HTTP.';
});
