// VECTOR Contacts · Merge duplicates — zero dependencies.
// The markup in index.html is Noa Grant's address book on Thu, Dec 24, 2026 at 18:40; the contact is Avery Lane.
// Contacts: Merge 2 contacts turns two records into one contact that keeps both phones and one email.
// Lists: Add to Neighbors flies Avery's portrait into the list, once.
// Share Cards: the Work phone checkbox takes the work number in and out of the shared card only.
;(() => {
  'use strict';

  const mount = (root) => {
    const cfg = JSON.parse(root.dataset.cfg);
    const q = (s, el = root) => el.querySelector(s), qa = (s, el = root) => [...el.querySelectorAll(s)];
    const view = (k) => q(`[data-view="${k}"]`);
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

    // ——— views ———
    const setView = (k) => {
      qa('[data-view]').forEach(el => el.classList.toggle('is-on', el.dataset.view === k));
      qa('[data-nav]').forEach(a => a.dataset.nav === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    };
    qa('[data-nav]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      if (cfg.views.includes(a.dataset.nav)) setView(a.dataset.nav);
    }));

    // ——— Contacts: merge, once ———
    // the merge changes the whole address book: counts, the vCard source and the review badge read data-merged on the root
    const setMerged = (on) => { view('contacts').dataset.state = on ? cfg.after.contacts : cfg.start.contacts; on ? root.dataset.merged = '1' : delete root.dataset.merged; };
    q('[data-merge]').addEventListener('click', () => setMerged(true));

    // ——— Lists: add Avery to Neighbors, once ———
    const lists = view('lists');
    const box = (el) => { const r = el.getBoundingClientRect(), o = root.getBoundingClientRect(), k = o.width / root.offsetWidth; return { x: (r.left - o.left) / k, y: (r.top - o.top) / k, w: r.width / k }; };
    q('[data-add]').addEventListener('click', () => {
      if (lists.dataset.state === cfg.after.lists || q('.ct-fly')) return;   // a repeat tap never adds Avery twice
      const from = q('.ct-sel-av', lists), to = q('.ct-new-av', lists);
      const a = box(from), b = box(to);
      const fly = from.cloneNode(true);
      fly.classList.add('ct-fly');
      fly.style.transform = `translate(${a.x}px, ${a.y}px)`;
      root.appendChild(fly);
      void fly.offsetWidth;
      fly.style.transform = `translate(${b.x}px, ${b.y}px) scale(${b.w / a.w})`;
      later(() => { lists.dataset.state = cfg.after.lists; }, 440);
      later(() => fly.remove(), 540);
    });

    // ——— Share Cards: the work phone in or out of the shared card ———
    const share = view('share');
    q('[data-work]').addEventListener('click', () => { share.dataset.state = share.dataset.state === cfg.after.share ? cfg.start.share : cfg.after.share; });

    const reset = () => {
      root.classList.add('is-cut');
      timers.forEach(clearTimeout); timers.clear();
      qa('.ct-fly').forEach(f => f.remove());
      setMerged(false);
      lists.dataset.state = cfg.start.lists;
      share.dataset.state = cfg.start.share;
      setView('contacts');
      void root.offsetWidth;
      root.classList.remove('is-cut');
    };
    reset();
    root.ct = { reset, setView, setMerged };
  };

  document.querySelectorAll('.ct[data-live]').forEach(mount);
})();
