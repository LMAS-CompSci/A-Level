/* Flash cards: shared code for the prototypes.
   Loads flashcards/decks.json and draws card faces and the deck picker.
   A card is either an image  {"img": "cards/1.4.1/01.webp"}  (question on the
   left half, answer on the right half) or text  {"q": "...", "a": "..."}. */
const FC = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const byKey = {}; let loadedBase = '';
  async function load(base) {
    const res = await fetch(base + 'decks.json');
    if (!res.ok) throw new Error('Could not load the decks');
    const data = await res.json();
    data.decks.forEach(d => d.cards.forEach((c, i) => { c.deck = d; c.n = i + 1; c.key = d.id + '#' + (i + 1); byKey[c.key] = c; }));
    loadedBase = base;
    return data.decks;
  }

  // Text answers: lines starting "- " become bullets, `code` becomes code.
  function text(s) {
    const lines = esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').split('\n');
    let html = '', inList = false;
    for (const l of lines) {
      if (l.startsWith('- ')) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${l.slice(2)}</li>`; }
      else { if (inList) { html += '</ul>'; inList = false; } if (l.trim()) html += `<p>${l}</p>`; }
    }
    return html + (inList ? '</ul>' : '');
  }

  const enlargeBtn = (card, side) => `<button type="button" class="fc-enlarge" data-key="${esc(card.key)}" data-side="${side}" aria-label="Enlarge the ${side === 'q' ? 'question' : 'answer'}" title="Enlarge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;

  /* ---------- Full-screen viewer ---------- */
  let viewer;
  function enlarge(card, side) {
    if (!viewer) {
      viewer = document.createElement('dialog');
      viewer.className = 'fc-viewer';
      viewer.setAttribute('aria-label', 'Enlarged flash card');
      viewer.innerHTML = `<div class="fc-v-bar"><span class="fc-v-title"></span><span class="btn-row"><button type="button" class="btn fc-v-zoom" aria-pressed="false">Zoom in</button><button type="button" class="btn primary fc-v-close">Close</button></span></div><div class="fc-v-body"></div>`;
      document.body.append(viewer);
      viewer.querySelector('.fc-v-close').onclick = () => viewer.close();
      viewer.querySelector('.fc-v-zoom').onclick = e => {
        const on = viewer.classList.toggle('zoomed');
        e.currentTarget.textContent = on ? 'Zoom out' : 'Zoom in'; e.currentTarget.setAttribute('aria-pressed', on);
        const b = viewer.querySelector('.fc-v-body'); b.scrollLeft = on ? (b.scrollWidth - b.clientWidth) / 2 : 0; b.scrollTop = on ? (b.scrollHeight - b.clientHeight) / 2 : 0;
      };
      viewer.addEventListener('click', e => { if (e.target === viewer || e.target.classList.contains('fc-v-body')) viewer.close(); });
    }
    viewer.classList.remove('zoomed');
    viewer.querySelector('.fc-v-zoom').textContent = 'Zoom in';
    viewer.querySelector('.fc-v-title').innerHTML = `<span class="fc-label ${side}">${side === 'q' ? 'Question' : 'Answer'}</span> <span class="fc-deck-id">${esc(card.deck.id)}</span> ${esc(card.deck.title)} · card ${card.n}`;
    const words = card.img && (side === 'q' ? card.qt : card.at);
    viewer.querySelector('.fc-v-body').innerHTML = face(card, side, loadedBase, true) +
      (words ? `<details class="fc-v-text"><summary>Text version</summary><div>${text(words)}</div></details>` : '');
    viewer.showModal();
    viewer.querySelector('.fc-v-close').focus();
  }
  // Capture phase, so clicking the button does not also flip or uncover the card underneath
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.fc-enlarge');
    if (!b || b.closest('.fc-viewer')) return;
    e.preventDefault(); e.stopPropagation();
    const c = byKey[b.dataset.key]; if (c) enlarge(c, b.dataset.side);
  }, true);

  // side is 'q' or 'a'
  function face(card, side, base, eager) {
    if (card.img) {
      const label = `${side === 'q' ? 'Question' : 'Answer'}: ${card.deck.id} card ${card.n}`;
      // Optional sprite sheets: several cards stacked in one image, one card per row.
      const sheet = card.rows ? ` style="height:${card.rows * 100}%;transform:translate(${side === 'a' ? -50 : 0}%,${-card.row / card.rows * 100}%)"` : '';
      // Text version (if the deck has one) is read out by screen readers instead of the image label
      const words = side === 'q' ? card.qt : card.at;
      const sr = words ? `<div class="fc-visually-hidden">${label}. ${text(words)}</div>` : '';
      return `<div class="fc-face fc-img ${side}"><img src="${esc(base + card.img)}" alt="${words ? '' : esc(label)}"${sheet} ${eager ? '' : 'loading="lazy"'} decoding="async">${sr}${enlargeBtn(card, side)}</div>`;
    }
    return `<div class="fc-face fc-text ${side}"><div>${text(side === 'q' ? card.q : card.a)}</div>${enlargeBtn(card, side)}</div>`;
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
                <span class="fc-deck-id">${esc(d.id)}</span> <span class="fc-deck-name">${esc(d.title)}</span> <span class="fc-count">${d.cards.length}</span>${extra ? extra(d) : ''}</label></li>`).join('')}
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

  /* ---------- Progress, shared by every mode ----------
     { decks: [chosen deck ids], boxes: { "1.4.1#3": [box 1-3, last seen ms] }, deck: "last browsed" } */
  function progress() {
    const p = store.get('progress', null) || { decks: store.get('a:decks', store.get('c:decks', [])), boxes: store.get('c:boxes', {}) };
    p.decks = Array.isArray(p.decks) ? p.decks : []; p.boxes = p.boxes && typeof p.boxes === 'object' ? p.boxes : {};
    return p;
  }
  const saveProgress = p => store.set('progress', p);
  const box = c => ((progress().boxes[c.key] || [0])[0]);
  // Right answers move a card up a box (max 3); wrong answers send it back to box 1.
  function record(card, ok) {
    const p = progress(), b = (p.boxes[card.key] || [0])[0];
    p.boxes[card.key] = [ok ? Math.min(Math.max(b, 1) + 1, 3) : 1, Date.now()];
    saveProgress(p);
  }
  const setDecks = ids => { const p = progress(); p.decks = ids; saveProgress(p); };

  /* ---------- Save codes ----------
     A save code is the progress as JSON, Base64 encoded, with a short prefix.
     A downloaded progress file holds the same code. */
  const PREFIX = 'H446FC-';
  // Codes stay short: one digit (0 to 3) per card for each deck, e.g. { "1.4.1": "0120003" }.
  function exportCode() {
    const p = progress(), b = {};
    for (const [k, v] of Object.entries(p.boxes)) {
      const [deck, n] = k.split('#'), arr = (b[deck] = b[deck] || []);
      arr[n - 1] = v[0];
    }
    for (const d in b) b[d] = Array.from(b[d], x => x || 0).join('');
    const json = JSON.stringify({ v: 2, saved: new Date().toISOString(), decks: p.decks, b });
    return PREFIX + btoa(unescape(encodeURIComponent(json)));
  }
  function readCode(text) {
    let s = String(text).trim();
    if (!s.startsWith(PREFIX)) throw new Error('That is not a flash card save code. It should start with ' + PREFIX);
    let data;
    try { data = JSON.parse(decodeURIComponent(escape(atob(s.slice(PREFIX.length).replace(/\s+/g, ''))))); }
    catch { throw new Error('That save code is incomplete or has been changed. Copy the whole code and try again.'); }
    if (!data || data.v !== 2 || !data.b || typeof data.b !== 'object') throw new Error('That save code could not be read.');
    const t = Date.parse(data.saved) || 0, boxes = {};
    for (const [deck, digits] of Object.entries(data.b)) {
      if (!/^[\w.]+$/.test(deck) || typeof digits !== 'string') continue;
      [...digits].forEach((ch, i) => { if ('123'.includes(ch)) boxes[`${deck}#${i + 1}`] = [+ch, t]; });
    }
    return { decks: (Array.isArray(data.decks) ? data.decks : []).filter(x => typeof x === 'string'), boxes, saved: data.saved };
  }
  function summary(p) {
    const k = [0, 0, 0, 0]; Object.values(p.boxes).forEach(v => k[v[0]]++);
    const n = k[1] + k[2] + k[3];
    return n ? `${n} card${n === 1 ? '' : 's'} practised: ${k[3]} secure, ${k[2]} nearly there, ${k[1]} still learning.` : 'No cards practised yet.';
  }

  /* Save and load panel. onLoad() runs after progress is replaced. */
  function saveLoad(el, onLoad) {
    el.innerHTML = `
      <p class="fc-sl-sum" id="sl-sum"></p>
      <p>Your progress is kept in this browser. To carry it to another computer, or to keep it safe if your browser is cleared, save it as a code or a file, then load it next time.</p>
      <div class="fc-sl">
        <div>
          <h3>Save</h3>
          <div class="btn-row"><button class="btn" type="button" id="sl-copy">Copy save code</button><button class="btn" type="button" id="sl-file">Download file</button></div>
          <label for="sl-out" class="fc-sl-label">Your save code (paste it somewhere safe, such as an email to yourself or your school OneDrive)</label>
          <textarea id="sl-out" readonly rows="3"></textarea>
        </div>
        <div>
          <h3>Load</h3>
          <label for="sl-in" class="fc-sl-label">Paste a save code</label>
          <textarea id="sl-in" rows="3" placeholder="${PREFIX}…"></textarea>
          <div class="btn-row"><button class="btn" type="button" id="sl-load">Load code</button>
            <label class="btn" for="sl-upload">Load file</label><input type="file" id="sl-upload" accept=".json,.txt,application/json,text/plain" class="fc-visually-hidden"></div>
        </div>
      </div>
      <div class="fc-sl-confirm" id="sl-confirm" hidden>
        <p id="sl-confirm-text"></p>
        <div class="btn-row"><button class="btn bad" type="button" id="sl-replace">Replace my progress</button><button class="btn" type="button" id="sl-merge">Combine them</button><button class="btn" type="button" id="sl-cancel">Cancel</button></div>
      </div>
      <p class="fc-sl-msg" id="sl-msg" role="status" aria-live="polite"></p>`;
    const q = s => el.querySelector(s);
    let pending = null;
    const say = (t, bad) => { q('#sl-msg').textContent = t; q('#sl-msg').classList.toggle('bad', !!bad); };
    const refresh = () => { q('#sl-sum').textContent = summary(progress()); q('#sl-out').value = exportCode(); };
    refresh();
    const det = el.closest('details'); if (det) det.addEventListener('toggle', () => { if (det.open) refresh(); });
    q('#sl-copy').onclick = async () => {
      refresh(); q('#sl-out').select();
      try { await navigator.clipboard.writeText(q('#sl-out').value); say('Save code copied. Paste it somewhere safe.'); }
      catch { say('Select the code in the box and copy it (Ctrl+C).'); }
    };
    q('#sl-file').onclick = () => {
      refresh();
      const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([q('#sl-out').value], { type: 'text/plain' }));
      a.download = `flash-card-progress-${stamp}.txt`;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      say('If no file appeared, use Copy save code instead.');
    };
    function offer(text) {
      try { pending = readCode(text); } catch (e) { say(e.message, true); return; }
      const when = pending.saved ? ` saved on ${new Date(pending.saved).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : '';
      q('#sl-confirm-text').textContent = `This code${when} has: ${summary(pending)} Replace what is in this browser, or combine the two (keeping the most recent result for each card)?`;
      q('#sl-confirm').hidden = false; q('#sl-replace').focus(); say('');
    }
    function apply(merge) {
      const cur = progress(), next = { ...cur, decks: pending.decks.length ? pending.decks : cur.decks, boxes: merge ? { ...cur.boxes } : {} };
      for (const [k, v] of Object.entries(pending.boxes)) if (!next.boxes[k] || v[1] >= next.boxes[k][1]) next.boxes[k] = v;
      saveProgress(next); pending = null; q('#sl-confirm').hidden = true; q('#sl-in').value = '';
      refresh(); say('Progress loaded.'); if (onLoad) onLoad();
    }
    q('#sl-load').onclick = () => offer(q('#sl-in').value);
    q('#sl-upload').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(offer); e.target.value = ''; };
    q('#sl-replace').onclick = () => apply(false);
    q('#sl-merge').onclick = () => apply(true);
    q('#sl-cancel').onclick = () => { pending = null; q('#sl-confirm').hidden = true; };
    return { refresh };
  }

  /* Mode switcher shown at the top of each mode. base is the path to flashcards/. */
  const MODES = [['flip', 'Flip and test', 'One card at a time. Missed cards come back.'], ['browse', 'Browse decks', 'A whole deck, answers covered.'], ['boxes', 'Revision boxes', 'Spaced practice that tracks progress.']];
  function modes(el, current, base) {
    el.innerHTML = `<ul>${MODES.map(([id, name, desc]) => `<li><a href="${base}${id}/index.html"${id === current ? ' aria-current="page"' : ''}><strong>${name}</strong><span>${desc}</span></a></li>`).join('')}</ul>`;
  }

  return { esc, text, load, face, enlarge, shuffle, store, groups, picker, COMPONENTS, progress, saveProgress, box, record, setDecks, exportCode, readCode, summary, saveLoad, modes };
})();
