(() => {
  const deck = document.getElementById('deck');
  const sections = [...deck.querySelectorAll('.page')];
  const links = document.querySelectorAll('.nav-links a, .pagedot');

  // Both mobile front pages belong to Front. A long publication list can
  // occupy the whole viewport without most of the list ever being in view.
  function updateSection() {
    const midpoint = deck.getBoundingClientRect().top + deck.clientHeight / 2;
    const section = sections.find(el => el.getBoundingClientRect().bottom > midpoint);
    if (!section || section.id === document.body.dataset.section) return;
    document.body.dataset.section = section.id;
    links.forEach(link => {
      const active = link.hash === '#' + section.id;
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
      if (link.classList.contains('pagedot')) link.classList.toggle('on', active);
    });
  }
  deck.addEventListener('scroll', updateSection, { passive: true });
  new ResizeObserver(updateSection).observe(deck);
  updateSection();

  const news = document.getElementById('news');
  const mobile = window.matchMedia('(max-width: 860px)');
  const mobilePages = [document.querySelector('.intro'), news,
    document.getElementById('profile'), document.getElementById('projects')];

  // A single wheel notch often falls short of the browser's snap threshold.
  // Only take over at a page boundary. Touch, horizontal panning, zoom and
  // the contents of taller pages keep the browser's own scrolling behavior.
  let lastWheel = 0;
  let distance = 0;
  let turning = false;
  deck.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !event.cancelable ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) || event.target.closest('dialog')) return;
    const down = event.deltaY > 0;
    const column = event.target.closest('.pcol-left');
    if (column && (down ? column.scrollTop + column.clientHeight < column.scrollHeight - 1
                        : column.scrollTop > 1)) return;

    if (event.timeStamp - lastWheel > 145 || down !== (distance > 0)) {
      distance = 0;
      turning = false;
    }
    lastWheel = event.timeStamp;
    if (turning) {
      event.preventDefault();
      return;
    }
    const pages = mobile.matches ? mobilePages : sections;
    const viewport = deck.getBoundingClientRect();
    const edge = down ? viewport.bottom : viewport.top;
    const index = pages.findIndex(page => {
      const rect = page.getBoundingClientRect();
      return Math.abs((down ? rect.bottom : rect.top) - edge) < 2;
    });
    if (index < 0) return;
    const next = pages[index + (down ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    distance += event.deltaY * (event.deltaMode === 0 ? 1 : 40);
    if (Math.abs(distance) >= 36) {
      turning = true;
      next.scrollIntoView({ block: down ? 'start' : 'end' });
    }
  }, { passive: false });

  const briefs = document.getElementById('briefs');
  const toggle = news.querySelector('.all-news');
  toggle.hidden = briefs.childElementCount <= 2;
  toggle.addEventListener('click', () => {
    const expanded = news.classList.toggle('expanded');
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Less news' : 'All news';
    if (expanded) briefs.scrollIntoView({ block: 'nearest' });
    else news.scrollIntoView({ block: 'nearest' });
  });

  const list = document.getElementById('publist');
  function count(type, noun) {
    const selector = type ? '.pub[data-type="' + type + '"]' : '.pub';
    const n = list.querySelectorAll(selector).length;
    return n + ' ' + noun + (n === 1 ? '' : 's');
  }
  document.getElementById('publication-summary').textContent =
    count('', 'publication') + '　/　' + [count('journal', 'journal article'),
      count('conference', 'conference paper'), count('preprint', 'preprint')].join(', ');
})();
