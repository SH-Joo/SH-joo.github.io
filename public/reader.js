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

  // A story can be reached by its teaser, controls, keyboard or native swipe.
  const readers = new Map();
  for (const panel of document.querySelectorAll('[data-reader]')) {
    const track = panel.querySelector('.story-track');
    const articles = [...track.children];
    const pager = panel.querySelector('.story-pager');
    const briefs = panel.querySelector('.news-briefs');
    const counter = document.createElement('span');
    counter.setAttribute('aria-live', 'polite');
    counter.setAttribute('aria-atomic', 'true');
    let current = -1;

    function arrow(step) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', (step < 0 ? 'Previous ' : 'Next ') + panel.dataset.reader + ' story');
      button.setAttribute('aria-controls', track.id);
      button.textContent = step < 0 ? '←' : '→';
      button.addEventListener('click', () => turn(current + step));
      return button;
    }
    const prev = arrow(-1);
    const next = arrow(1);
    pager.append(prev, counter, next);
    pager.hidden = articles.length < 2;

    function turn(index) {
      if (!articles[index]) return;
      const offset = articles[index].getBoundingClientRect().left - track.getBoundingClientRect().left;
      track.scrollTo({ left: track.scrollLeft + offset });
      if (panel.getBoundingClientRect().top < deck.getBoundingClientRect().top - 2) {
        panel.scrollIntoView({block: 'start'});
      }
    }
    let width = track.clientWidth;
    function update() {
      // Preserve the article across rotation, even if the old pixel offset
      // is closer to a different snap point in the resized column.
      if (width !== track.clientWidth && current >= 0) {
        width = track.clientWidth;
        const offset = articles[current].getBoundingClientRect().left - track.getBoundingClientRect().left;
        track.scrollTo({left: track.scrollLeft + offset, behavior: 'instant'});
        return;
      }
      const left = track.getBoundingClientRect().left;
      const index = articles.findIndex(item => item.getBoundingClientRect().right > left + track.clientWidth * .45);
      if (index === current || index < 0) return;
      current = index;
      prev.disabled = !index;
      next.disabled = index === articles.length - 1;
      counter.textContent = (index + 1) + ' / ' + articles.length;
      if (track.contains(document.activeElement)) track.focus({preventScroll: true});
      articles.forEach((article, i) => {
        article.setAttribute('aria-hidden', String(i !== index));
        for (const child of article.children) child.inert = i !== index;
      });
      if (!briefs) return;
      briefs.replaceChildren();
      for (let step = 1; step <= Math.min(2, articles.length - 1); step++) {
        const i = (index + step) % articles.length;
        const jump = document.createElement('button');
        jump.type = 'button';
        const heading = document.createElement('strong');
        heading.textContent = articles[i].querySelector('h3').textContent;
        jump.append(articles[i].querySelector('.story-date').cloneNode(true), heading);
        jump.addEventListener('click', () => {
          track.focus({preventScroll: true});
          turn(i);
        });
        briefs.append(jump);
      }
    }
    track.addEventListener('scroll', update, {passive: true});
    new ResizeObserver(update).observe(track);
    track.addEventListener('click', event => {
      const teaser = event.target.closest('article[aria-hidden="true"]');
      if (teaser) turn(articles.indexOf(teaser));
    });
    track.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      track.focus({preventScroll: true});
      turn(current + (event.key === 'ArrowRight' ? 1 : -1));
    });
    update();
    readers.set(panel, {
      canTurn: down => down ? !next.disabled : !prev.disabled,
      advance: down => turn(current + (down ? 1 : -1))
    });
  }

  // Turn a story first, then the surrounding page. In the middle of a tall
  // page return no action so that the browser scrolls the remaining text.
  function turnAction(target, down) {
    const column = target.closest('.pcol-left');
    if (column && (down ? column.scrollTop + column.clientHeight < column.scrollHeight - 1
                        : column.scrollTop > 1)) return;
    const view = deck.getBoundingClientRect();
    const panel = target.closest('[data-reader]');
    const reader = readers.get(panel);
    if (reader?.canTurn(down)) {
      const page = panel.getBoundingClientRect();
      if (down ? page.bottom <= view.bottom + 2 : page.top >= view.top - 2) {
        return () => reader.advance(down);
      }
    }
    const pages = mobile.matches ? mobilePages : sections;
    const index = pages.findIndex(page => {
      const rect = page.getBoundingClientRect();
      return Math.abs(down ? rect.bottom - view.bottom : rect.top - view.top) < 2;
    });
    const next = index < 0 ? null : pages[index + (down ? 1 : -1)];
    if (next) return () => next.scrollIntoView({block: down ? 'start' : 'end'});
  }

  // Horizontal swipes use the native scroll rail. For a vertical swipe only
  // claim the gesture if there is another story or page in that direction.
  let touch;
  deck.addEventListener('touchstart', event => {
    const point = event.touches[0];
    touch = event.touches.length === 1 && !event.target.closest('dialog')
      ? {x: point.clientX, y: point.clientY} : null;
  }, {passive: true});
  deck.addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1 || !event.cancelable) return;
    const point = event.touches[0];
    const dy = touch.y - point.clientY;
    if (!touch.turn) {
      if (Math.abs(dy) <= Math.abs(touch.x - point.clientX)) { touch = null; return; }
      touch.turn = turnAction(event.target, dy > 0);
      if (!touch.turn) { touch = null; return; }
    }
    event.preventDefault();
    if (!touch.turned && Math.abs(dy) > 32) {
      touch.turn();
      touch.turned = true;
    }
  }, {passive: false});

  // A single wheel notch often falls short of the browser's snap threshold.
  // Only take over at a page boundary. Horizontal panning, zoom and
  // the contents of taller pages keep the browser's own scrolling behavior.
  let lastWheel = 0;
  let distance = 0;
  let turning = false;
  deck.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !event.cancelable ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) || event.target.closest('dialog')) return;
    const down = event.deltaY > 0;

    if (event.timeStamp - lastWheel > 145 || down !== (distance > 0)) {
      distance = 0;
      turning = false;
    }
    lastWheel = event.timeStamp;
    if (turning) {
      event.preventDefault();
      return;
    }
    const turn = turnAction(event.target, down);
    if (!turn) return;
    event.preventDefault();
    distance += event.deltaY * (event.deltaMode === 0 ? 1 : 40);
    if (Math.abs(distance) >= 36) {
      turning = true;
      turn();
    }
  }, { passive: false });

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
