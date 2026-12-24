/* Page des études MAIF : filtres par famille et par méthode.
   Sans JavaScript, toutes les études restent visibles et les filtres sont masqués. */
(function () {
  var page = document.querySelector('main.etudes');
  if (!page) return;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || page).querySelectorAll(s)); };
  var bar = page.querySelector('.filtres'), etat = page.querySelector('.filtre-etat'), liste = page.querySelector('#liste');
  var cards = $$('.etude'), familles = $$('.famille'), rows = $$('.mt tr[data-methode]');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = { famille: '', methode: '' };
  var noms = {};

  /* Les noms de méthodes du tableau deviennent des boutons de filtre */
  rows.forEach(function (r) {
    var span = r.querySelector('.mt-nom'), b = document.createElement('button');
    b.type = 'button'; b.className = 'mt-btn'; b.setAttribute('aria-pressed', 'false');
    b.dataset.methode = r.dataset.methode; b.textContent = span.textContent;
    noms[r.dataset.methode] = span.textContent;
    span.parentNode.replaceChild(b, span);
  });
  var famNoms = {};
  $$('button', bar).forEach(function (b) { if (b.dataset.famille) famNoms[b.dataset.famille] = b.firstChild.textContent.trim(); });
  bar.hidden = false;
  var intro = page.querySelector('.mt-intro');
  if (intro) intro.textContent += ' Cliquez sur une méthode pour n’afficher que ces études.';

  var reset = document.createElement('button');
  reset.type = 'button'; reset.className = 'filtre-reset'; reset.textContent = 'Afficher toutes les études'; reset.hidden = true;
  etat.parentNode.insertBefore(reset, etat.nextSibling);

  function apply(scroll) {
    var n = 0;
    cards.forEach(function (c) {
      var fam = c.closest('.famille').dataset.famille;
      var ok = (!state.famille || fam === state.famille) && (!state.methode || c.dataset.methodes.split(' ').indexOf(state.methode) > -1);
      c.hidden = !ok; if (ok) n++;
    });
    familles.forEach(function (f) { f.hidden = !f.querySelector('.etude:not([hidden])'); });
    $$('button', bar).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.famille === state.famille && !state.methode)); });
    rows.forEach(function (r) {
      var on = r.dataset.methode === state.methode;
      r.classList.toggle('is-on', on); r.querySelector('.mt-btn').setAttribute('aria-pressed', String(on));
    });
    var filtre = state.methode ? noms[state.methode] : (state.famille ? famNoms[state.famille] : '');
    etat.textContent = filtre ? n + (n > 1 ? ' études affichées' : ' étude affichée') + ' : ' + filtre + '.' : '';
    reset.hidden = !filtre;
    if (scroll && liste) liste.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    state.famille = b.dataset.famille || ''; state.methode = ''; apply(false);
  });
  page.querySelector('.mt').addEventListener('click', function (e) {
    var b = e.target.closest('.mt-btn'); if (!b) return;
    state.methode = state.methode === b.dataset.methode ? '' : b.dataset.methode; state.famille = ''; apply(true);
  });
  reset.addEventListener('click', function () { state.famille = ''; state.methode = ''; apply(false); bar.querySelector('button').focus(); });
})();
