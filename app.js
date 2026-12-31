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
  button.append(el('span','badge' + (p.outsideFC ? '' : ' neutral'), p.outsideFC ? 'Fuera de FC*' : 'En FC'));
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
  title.append(el('p','eyebrow',p.position + ' · FICHA DE JUGADOR'));
  const h = el('h2','',p.name); h.id = 'detail-title';
  title.append(h,el('p','club',p.club + ' · ' + p.nationality));
  header.append(portrait(),title);
  const facts = el('div','facts');
  ['OVR ' + p.ovr,'POT ' + p.pot,age(p.birthDate) + ' años',p.heightCm + ' cm','Pie ' + p.foot].forEach(t => facts.append(el('span','',t)));
  content.append(header,facts,el('p','detail-note',p.outsideFC
    ? 'Fuera de FC*: candidato editorial sin presencia localizada en la consulta de FC 27. Estado pendiente de verificación exhaustiva.'
    : 'Presencia en FC 27 documentada. Las puntuaciones de esta web son estimaciones editoriales.'));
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
  const result = players.filter(p =>
    (!query || normalize([p.name,p.club,p.nationality].join(' ')).includes(query)) &&
    (!pos || p.position === pos) &&
    (!$('only-outside').checked || p.outsideFC) &&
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
['search','position','ovr-min','ovr-max','pot-min','pot-max','only-outside','sort'].forEach(id => {
  $(id).addEventListener('input',render);
});
$('reset').addEventListener('click', () => {
  $('search').value = ''; $('position').value = ''; $('only-outside').checked = false;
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
fetch('./players.json').then(response => {
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}).then(data => {
  if (!Array.isArray(data)) throw new Error('Formato inválido');
  players = data;
  $('total').textContent = players.length;
  $('outside').textContent = players.filter(p => p.outsideFC).length;
  render();
}).catch(() => {
  $('count').textContent = 'No se pudo cargar players.json. Comprueba el archivo y abre la web mediante un servidor HTTP.';
});
