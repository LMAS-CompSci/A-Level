/* Flash cards: shared code for the prototypes.
   Loads flashcards/decks.json and draws card faces and the deck picker.
   A card is either an image  {"img": "cards/1.4.1/01.webp"}  (question on the
   left half, answer on the right half) or text  {"q": "...", "a": "..."}. */
const FC = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  async function load(base) {
    const res = await fetch(base + 'decks.json');
    if (!res.ok) throw new Error('Could not load the decks');
    const data = await res.json();
    data.decks.forEach(d => d.cards.forEach((c, i) => { c.deck = d; c.n = i + 1; c.key = d.id + '#' + (i + 1); }));
    return data.decks;
  }

  // Text answers: lines starting "- " become bullets, `code` becomes code.
  function text(s) {
    const lines = esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').split('\n');
    let html = '', inList = false;
    for (const l of lines) {
      if (l.startsWith('- ')) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${l.slice(2)}</li>`; }
      else { if (inList) { html += '</ul>'; inList = false; } if (l.trim()) html += `<p>${l}</p>`; }
    }
    return html + (inList ? '</ul>' : '');
  }

  // side is 'q' or 'a'
  function face(card, side, base, eager) {
    if (card.img) {
      const label = `${side === 'q' ? 'Question' : 'Answer'}: ${card.deck.id} card ${card.n}`;
      // Optional sprite sheets: several cards stacked in one image, one card per row.
      const sheet = card.rows ? ` style="height:${card.rows * 100}%;transform:translate(${side === 'a' ? -50 : 0}%,${-card.row / card.rows * 100}%)"` : '';
      return `<div class="fc-face fc-img ${side}"><img src="${esc(base + card.img)}" alt="${esc(label)}"${sheet} ${eager ? '' : 'loading="lazy"'} decoding="async"></div>`;
    }
    return `<div class="fc-face fc-text ${side}"><div>${text(side === 'q' ? card.q : card.a)}</div></div>`;
  }

  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  const store = {
    get(k, d) { try { const v = localStorage.getItem('fc:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('fc:' + k, JSON.stringify(v)); } catch { /* storage off */ } }
  };

  const COMPONENTS = { '01': 'Component 01: Computer systems', '02': 'Component 02: Algorithms and programming' };

  // Group decks: component -> topic -> decks
  function groups(decks) {
    const out = [];
    for (const d of decks) {
      let c = out.find(x => x.id === d.component);
      if (!c) out.push(c = { id: d.component, title: COMPONENTS[d.component] || 'Component ' + d.component, topics: [] });
      let t = c.topics.find(x => x.id === d.topic);
      if (!t) c.topics.push(t = { id: d.topic, title: d.topicTitle, decks: [] });
      t.decks.push(d);
    }
    return out;
  }

  /* Deck picker: ticks grouped by component and topic, with "all" ticks.
     Calls onChange(selectedIds) whenever the selection changes. */
  function picker(el, decks, selected, onChange, extra) {
    const sel = new Set(selected);
    el.innerHTML = groups(decks).map(c => `
      <fieldset class="fc-comp c${c.id}">
        <legend><label><input type="checkbox" data-all="${c.id}"> ${esc(c.title)}</label></legend>
        ${c.topics.map(t => `
          <div class="fc-topic">
            <p class="fc-topic-h"><label><input type="checkbox" data-topic="${t.id}"> <span class="spec-code">${t.id}</span>${esc(t.title)}</label></p>
            <ul>${t.decks.map(d => `
              <li><label><input type="checkbox" value="${esc(d.id)}" ${sel.has(d.id) ? 'checked' : ''}>
                <span class="fc-deck-id">${esc(d.id)}</span> ${esc(d.title)} <span class="fc-count">${d.cards.length}</span>${extra ? extra(d) : ''}</label></li>`).join('')}
            </ul>
          </div>`).join('')}
      </fieldset>`).join('');
    const boxes = [...el.querySelectorAll('input[value]')];
    function sync() {
      el.querySelectorAll('[data-topic],[data-all]').forEach(g => {
        const scope = g.dataset.topic ? g.closest('.fc-topic') : g.closest('.fc-comp');
        const kids = [...scope.querySelectorAll('input[value]')];
        const n = kids.filter(k => k.checked).length;
        g.checked = n === kids.length; g.indeterminate = n > 0 && n < kids.length;
      });
      onChange(boxes.filter(b => b.checked).map(b => b.value));
    }
    el.addEventListener('change', e => {
      const g = e.target;
      if (g.dataset.topic || g.dataset.all) {
        const scope = g.dataset.topic ? g.closest('.fc-topic') : g.closest('.fc-comp');
        scope.querySelectorAll('input[value]').forEach(k => { k.checked = g.checked; });
      }
      sync();
    });
    sync();
    return {
      set(ids) { const s = new Set(ids); boxes.forEach(b => { b.checked = s.has(b.value); }); sync(); }
    };
  }

  return { esc, load, face, shuffle, store, groups, picker, COMPONENTS };
})();
