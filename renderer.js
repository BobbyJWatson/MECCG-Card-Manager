(function () {
  'use strict';

  const RARITY_ORDER = ['Fixed', 'Common', 'Uncommon', 'Rare'];

  let cardSets = [];      // [{id, name, shortName, cards:[...]}]
  let collection = {};    // { cardId: {bb, bl} }
  let collectionPath = '';
  let currentTabId = null; // active set id within the Collection screen
  let saveTimer = null;
  let cardIndex = {};     // cardId -> {card, setShortName}
  let currentModalCardId = null;

  const totalCardsCount = () => cardSets.reduce((s, set) => s + set.cards.length, 0);

  function buildCardIndex() {
    cardIndex = {};
    cardSets.forEach((set) => {
      set.cards.forEach((card) => {
        cardIndex[card.id] = { card, setShortName: set.shortName };
      });
    });
  }

  // Card NAME is translated in all 8 languages (from the card database); card
  // TEXT, Type, Alignment, Rarity and set/tab names are not (no reliable
  // translation source for them), so they always stay in English.
  function displayName(card) {
    const lang = window.i18n.getLanguage();
    return (card.names && card.names[lang]) || card.name;
  }

  function rarityBucket(rarity) {
    return RARITY_ORDER.includes(rarity) ? rarity : 'Other';
  }

  function isOwned(cardId) {
    const c = collection[cardId];
    return !!c && ((c.bb || 0) > 0 || (c.bl || 0) > 0);
  }

  function getCount(cardId) {
    const c = collection[cardId];
    return { bb: (c && c.bb) || 0, bl: (c && c.bl) || 0 };
  }

  function setCount(cardId, field, value) {
    const clamped = Math.max(0, value);
    if (!collection[cardId]) collection[cardId] = { bb: 0, bl: 0 };
    collection[cardId][field] = clamped;
    scheduleSave();
  }

  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      window.meccgAPI.saveCollection(collection);
    }, 400);
  }

  // ---------- Header ----------
  function renderHeaderTotal() {
    let sum = 0;
    for (const id in collection) {
      sum += (collection[id].bb || 0) + (collection[id].bl || 0);
    }
    document.getElementById('totalCards').textContent = sum.toLocaleString('en-US');
  }

  // ---------- Screens ----------
  function showScreen(name) {
    document.querySelectorAll('.screen').forEach((el) => el.classList.add('hidden'));
    document.getElementById(name + 'Screen').classList.remove('hidden');

    if (name === 'collection') {
      if (!currentTabId) selectTab(cardSets[0].id);
      else renderTabs();
    } else if (name === 'summary') {
      renderSummaryView();
    } else if (name === 'settings') {
      document.getElementById('settingsCollectionPath').textContent = collectionPath;
      renderLanguageGrid();
    }
  }

  // ---------- Tabs ----------
  function renderTabs() {
    const nav = document.getElementById('tabs');
    nav.innerHTML = '';

    cardSets.forEach((set) => {
      const owned = set.cards.filter((c) => isOwned(c.id)).length;
      const btn = document.createElement('button');
      btn.className = 'tab-btn' + (currentTabId === set.id ? ' active' : '');
      btn.innerHTML = `<span class="tab-title">${set.shortName}</span><span class="tab-sub">${owned}/${set.cards.length}</span>`;
      btn.addEventListener('click', () => selectTab(set.id));
      nav.appendChild(btn);
    });
  }

  function selectTab(tabId) {
    currentTabId = tabId;
    document.getElementById('searchInput').value = '';
    renderTabs();
    renderSetView();
  }

  // ---------- Set view ----------
  function currentSet() {
    return cardSets.find((s) => s.id === currentTabId);
  }

  function populateFilterOptions() {
    const set = currentSet();
    const typeSel = document.getElementById('typeFilter');
    const alignSel = document.getElementById('alignmentFilter');
    const raritySel = document.getElementById('rarityFilter');

    const types = [...new Set(set.cards.map((c) => c.type).filter(Boolean))].sort();
    const aligns = [...new Set(set.cards.map((c) => c.alignment).filter(Boolean))].sort();
    const rarities = [...new Set(set.cards.map((c) => c.rarity).filter(Boolean))].sort();

    typeSel.innerHTML = `<option value="">${window.i18n.t('filter_all_types')}</option>` + types.map((v) => `<option value="${v}">${v}</option>`).join('');
    alignSel.innerHTML = `<option value="">${window.i18n.t('filter_all_alignments')}</option>` + aligns.map((a) => `<option value="${a}">${a}</option>`).join('');
    raritySel.innerHTML = `<option value="">${window.i18n.t('filter_all_rarities')}</option>` + rarities.map((r) => `<option value="${r}">${r}</option>`).join('');
  }

  function refreshFilterDefaultLabels() {
    [['typeFilter', 'filter_all_types'], ['alignmentFilter', 'filter_all_alignments'], ['rarityFilter', 'filter_all_rarities']]
      .forEach(([id, key]) => {
        const opt = document.getElementById(id).querySelector('option[value=""]');
        if (opt) opt.textContent = window.i18n.t(key);
      });
  }

  function renderSetView() {
    populateFilterOptions();
    renderCardsTable();
  }

  function renderCardsTable() {
    const set = currentSet();
    const search = normalizeSearch(document.getElementById('searchInput').value.trim());
    const typeF = document.getElementById('typeFilter').value;
    const alignF = document.getElementById('alignmentFilter').value;
    const rarityF = document.getElementById('rarityFilter').value;

    const filtered = set.cards.filter((c) => {
      if (search
        && !normalizeSearch(displayName(c)).includes(search)
        && !normalizeSearch(c.name).includes(search)
        && !c.id.toLowerCase().includes(search)) return false;
      if (typeF && c.type !== typeF) return false;
      if (alignF && c.alignment !== alignF) return false;
      if (rarityF && c.rarity !== rarityF) return false;
      return true;
    });

    const tbody = document.getElementById('cardsTbody');
    tbody.innerHTML = '';
    const frag = document.createDocumentFragment();

    filtered.forEach((card) => {
      const { bb, bl } = getCount(card.id);
      const tr = document.createElement('tr');
      tr.dataset.cardId = card.id;
      tr.innerHTML = `
        <td class="col-name"><span class="card-name-link" data-card-id="${card.id}">${escapeHtml(displayName(card))}</span></td>
        <td>${escapeHtml(card.type || '')}</td>
        <td class="align-${cssSafe(card.alignment)}">${escapeHtml(card.alignment || '')}</td>
        <td class="rarity-${cssSafe(card.rarity)}">${escapeHtml(card.rarity || '')}</td>
        <td class="col-count" colspan="2">
          <div class="counters">
            <div class="counter">
              <span class="counter-label bb">BB</span>
              <button class="dec" data-field="bb">−</button>
              <span class="counter-value bb-value">${bb}</span>
              <button class="inc" data-field="bb">+</button>
            </div>
            <div class="counter">
              <span class="counter-label bl">BL</span>
              <button class="dec" data-field="bl">−</button>
              <span class="counter-value bl-value">${bl}</span>
              <button class="inc" data-field="bl">+</button>
            </div>
          </div>
        </td>`;
      frag.appendChild(tr);
    });
    tbody.appendChild(frag);

    document.getElementById('emptyState').classList.toggle('hidden', filtered.length > 0);
    document.getElementById('cardsTable').classList.toggle('hidden', filtered.length === 0);
  }

  function cssSafe(v) {
    return (v || '').replace(/[^A-Za-z0-9]/g, '');
  }
  function normalizeSearch(s) {
    return String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // Delegated click handler: counters + card-name links
  document.getElementById('cardsTbody').addEventListener('click', (e) => {
    const nameLink = e.target.closest('.card-name-link');
    if (nameLink) {
      openCardModal(nameLink.dataset.cardId);
      return;
    }
    const btn = e.target.closest('button');
    if (!btn) return;
    const tr = e.target.closest('tr');
    const cardId = tr.dataset.cardId;
    const field = btn.dataset.field;
    const current = getCount(cardId)[field];
    const delta = btn.classList.contains('inc') ? 1 : -1;
    const next = current + delta;
    setCount(cardId, field, next);

    // Update just this row's value + header/tab counters
    const valueEl = tr.querySelector(`.${field}-value`);
    valueEl.textContent = Math.max(0, next);
    renderHeaderTotal();
    renderTabs();
  });

  // ---------- Card detail modal ----------
  function imageUrlFor(card) {
    if (!card.image) return null;
    return `meccg-img://${card.image}`;
  }

  function openCardModal(cardId) {
    const entry = cardIndex[cardId];
    if (!entry) return;
    const { card, setShortName } = entry;
    currentModalCardId = cardId;

    const shownName = displayName(card);
    const uiLang = window.i18n.getLanguage();
    document.getElementById('cardModalName').textContent = shownName;
    document.getElementById('cardModalType').textContent = card.type || '—';
    document.getElementById('cardModalAlignment').textContent = card.alignment || '—';
    document.getElementById('cardModalAlignment').className = 'card-modal-field align-' + cssSafe(card.alignment);
    document.getElementById('cardModalRarity').textContent = card.rarity || '—';
    document.getElementById('cardModalRarity').className = 'card-modal-field rarity-' + cssSafe(card.rarity);
    document.getElementById('cardModalSet').textContent = setShortName;
    document.getElementById('cardModalArtist').textContent = card.artist || '—';
    // Card rules text is translated for most cards in French and Spanish
    // (sourced from the community card database); other languages, and the
    // ~2% of cards without a translated text, fall back to English.
    const translatedText = card.textLang && card.textLang[uiLang];
    document.getElementById('cardModalText').textContent = translatedText || card.text || '';
    document.getElementById('cardModalTextNote').textContent =
      (uiLang === 'en' || translatedText) ? '' : window.i18n.t('modal_card_text_english_note');

    const img = document.getElementById('cardModalImage');
    const noImg = document.getElementById('cardModalNoImage');
    const url = imageUrlFor(card);
    if (url) {
      img.src = url;
      img.alt = shownName;
      img.classList.remove('hidden');
      noImg.classList.add('hidden');
    } else {
      img.classList.add('hidden');
      noImg.classList.remove('hidden');
    }

    updateModalCounters(cardId);
    document.getElementById('cardModal').classList.remove('hidden');
  }

  function updateModalCounters(cardId) {
    const { bb, bl } = getCount(cardId);
    const modal = document.getElementById('cardModal');
    modal.querySelector('.bb-value').textContent = bb;
    modal.querySelector('.bl-value').textContent = bl;
  }

  function closeCardModal() {
    document.getElementById('cardModal').classList.add('hidden');
    currentModalCardId = null;
  }

  document.querySelector('#cardModal .card-modal-counters').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn || !currentModalCardId) return;
    const field = btn.dataset.field;
    const current = getCount(currentModalCardId)[field];
    const delta = btn.classList.contains('inc') ? 1 : -1;
    setCount(currentModalCardId, field, current + delta);
    updateModalCounters(currentModalCardId);
    renderHeaderTotal();
    renderTabs();
    // Keep the underlying table row in sync if visible.
    const tr = document.querySelector(`#cardsTbody tr[data-card-id="${currentModalCardId}"]`);
    if (tr) {
      const valueEl = tr.querySelector(`.${field}-value`);
      if (valueEl) valueEl.textContent = Math.max(0, current + delta);
    }
    if (document.getElementById('summaryScreen').classList.contains('hidden') === false) {
      renderSummaryView();
    }
  });

  document.getElementById('closeCardModalBtn').addEventListener('click', closeCardModal);
  document.getElementById('cardModal').addEventListener('click', (e) => {
    if (e.target.id === 'cardModal') closeCardModal();
  });

  // ---------- Image lightbox ----------
  function openLightbox(src, alt) {
    const lb = document.getElementById('imageLightbox');
    document.getElementById('lightboxImage').src = src;
    document.getElementById('lightboxImage').alt = alt || '';
    lb.classList.remove('hidden');
  }
  function closeLightbox() {
    document.getElementById('imageLightbox').classList.add('hidden');
  }
  document.getElementById('cardModalImage').addEventListener('click', (e) => {
    openLightbox(e.target.src, e.target.alt);
  });
  document.getElementById('imageLightbox').addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!document.getElementById('confirmModal').classList.contains('hidden')) closeConfirmModal();
    else if (!document.getElementById('resetModal').classList.contains('hidden')) closeResetModal();
    else if (!document.getElementById('imageLightbox').classList.contains('hidden')) closeLightbox();
    else if (!document.getElementById('cardModal').classList.contains('hidden')) closeCardModal();
    else if (document.getElementById('homeScreen').classList.contains('hidden')) showScreen('home');
  });

  // ---------- Reset collection ----------
  let confirmPendingAction = null;

  function openConfirmModal(message, onConfirm) {
    document.getElementById('confirmModalText').textContent = message;
    confirmPendingAction = onConfirm;
    document.getElementById('confirmModal').classList.remove('hidden');
  }
  function closeConfirmModal() {
    document.getElementById('confirmModal').classList.add('hidden');
    confirmPendingAction = null;
  }
  document.getElementById('confirmModalCancelBtn').addEventListener('click', closeConfirmModal);
  document.getElementById('confirmModalOkBtn').addEventListener('click', () => {
    const action = confirmPendingAction;
    closeConfirmModal();
    if (action) action();
  });
  document.getElementById('confirmModal').addEventListener('click', (e) => {
    if (e.target.id === 'confirmModal') closeConfirmModal();
  });

  function renderResetSeriesList() {
    const list = document.getElementById('resetSeriesList');
    list.innerHTML = '';
    cardSets.forEach((set) => {
      const owned = set.cards.filter((c) => isOwned(c.id)).length;
      const row = document.createElement('div');
      row.className = 'reset-series-row';
      row.innerHTML = `
        <span class="reset-series-name">${escapeHtml(set.shortName)}</span>
        <span class="reset-series-count">${owned}/${set.cards.length}</span>
        <button class="btn btn-secondary btn-small reset-series-btn" data-set-id="${set.id}">${window.i18n.t('label_reset')}</button>`;
      list.appendChild(row);
    });
  }

  function openResetModal() {
    renderResetSeriesList();
    document.getElementById('resetModal').classList.remove('hidden');
  }
  function closeResetModal() {
    document.getElementById('resetModal').classList.add('hidden');
  }
  document.getElementById('closeResetModalBtn').addEventListener('click', closeResetModal);
  document.getElementById('resetModal').addEventListener('click', (e) => {
    if (e.target.id === 'resetModal') closeResetModal();
  });

  document.getElementById('resetSeriesList').addEventListener('click', (e) => {
    const btn = e.target.closest('.reset-series-btn');
    if (!btn) return;
    const setId = btn.dataset.setId;
    const set = cardSets.find((s) => s.id === setId);
    if (!set) return;
    openConfirmModal(window.i18n.t('confirm_reset_series_tpl', { name: set.shortName }), () => resetSeries(setId));
  });

  document.getElementById('resetAllSeriesBtn').addEventListener('click', () => {
    openConfirmModal(window.i18n.t('confirm_reset_all_tpl'), resetAllSeries);
  });

  function afterReset() {
    renderHeaderTotal();
    renderTabs();
    if (currentTabId) renderCardsTable();
    if (!document.getElementById('summaryScreen').classList.contains('hidden')) renderSummaryView();
    if (currentModalCardId) updateModalCounters(currentModalCardId);
    renderResetSeriesList();
  }

  function resetSeries(setId) {
    const set = cardSets.find((s) => s.id === setId);
    if (!set) return;
    set.cards.forEach((card) => { delete collection[card.id]; });
    window.meccgAPI.saveCollection(collection);
    afterReset();
    showToast(window.i18n.t('toast_reset_series_tpl', { name: set.shortName }));
  }

  function resetAllSeries() {
    collection = {};
    window.meccgAPI.saveCollection(collection);
    afterReset();
    showToast(window.i18n.t('toast_reset_all'));
  }

  // ---------- Summary view ----------
  function renderSummaryView() {
    const total = totalCardsCount();
    let totalBB = 0, totalBL = 0, uniqueOwned = 0;

    for (const set of cardSets) {
      for (const card of set.cards) {
        const { bb, bl } = getCount(card.id);
        totalBB += bb;
        totalBL += bl;
        if (bb > 0 || bl > 0) uniqueOwned++;
      }
    }

    document.getElementById('statTotalDup').textContent = (totalBB + totalBL).toLocaleString('en-US');
    document.getElementById('statTotalBB').textContent = totalBB.toLocaleString('en-US');
    document.getElementById('statTotalBL').textContent = totalBL.toLocaleString('en-US');
    document.getElementById('statUnique').textContent = `${uniqueOwned} / ${total}`;
    document.getElementById('statBB').textContent = totalBB.toLocaleString('en-US');
    document.getElementById('statBL').textContent = totalBL.toLocaleString('en-US');

    const pct = total > 0 ? (uniqueOwned / total) * 100 : 0;
    document.getElementById('completionPct').textContent = pct.toFixed(1) + '%';
    document.getElementById('completionFill').style.width = pct.toFixed(2) + '%';

    // Detail table
    const tbody = document.getElementById('summaryTbody');
    tbody.innerHTML = '';

    const grand = { Fixed: [0, 0], Common: [0, 0], Uncommon: [0, 0], Rare: [0, 0], Other: [0, 0], total: [0, 0], bb: 0, bl: 0 };

    cardSets.forEach((set) => {
      const buckets = { Fixed: [0, 0], Common: [0, 0], Uncommon: [0, 0], Rare: [0, 0], Other: [0, 0] };
      let setOwned = 0, setBB = 0, setBL = 0;

      set.cards.forEach((card) => {
        const bucket = rarityBucket(card.rarity);
        buckets[bucket][1] += 1;
        grand[bucket][1] += 1;
        const { bb, bl } = getCount(card.id);
        setBB += bb;
        setBL += bl;
        if (bb > 0 || bl > 0) {
          buckets[bucket][0] += 1;
          grand[bucket][0] += 1;
          setOwned += 1;
        }
      });

      grand.total[0] += setOwned;
      grand.total[1] += set.cards.length;
      grand.bb += setBB;
      grand.bl += setBL;

      const setPct = set.cards.length ? (setOwned / set.cards.length) * 100 : 0;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(set.shortName)}</td>
        <td>${buckets.Fixed[0]}/${buckets.Fixed[1]}</td>
        <td>${buckets.Common[0]}/${buckets.Common[1]}</td>
        <td>${buckets.Uncommon[0]}/${buckets.Uncommon[1]}</td>
        <td>${buckets.Rare[0]}/${buckets.Rare[1]}</td>
        <td>${buckets.Other[0]}/${buckets.Other[1]}</td>
        <td><strong>${setOwned}/${set.cards.length}</strong></td>
        <td class="bb">${setBB}</td>
        <td class="bl">${setBL}</td>
        <td>${setPct.toFixed(0)}%</td>`;
      tbody.appendChild(tr);
    });

    const grandPct = grand.total[1] ? (grand.total[0] / grand.total[1]) * 100 : 0;
    const trTotal = document.createElement('tr');
    trTotal.innerHTML = `
      <td>TOTAL</td>
      <td>${grand.Fixed[0]}/${grand.Fixed[1]}</td>
      <td>${grand.Common[0]}/${grand.Common[1]}</td>
      <td>${grand.Uncommon[0]}/${grand.Uncommon[1]}</td>
      <td>${grand.Rare[0]}/${grand.Rare[1]}</td>
      <td>${grand.Other[0]}/${grand.Other[1]}</td>
      <td>${grand.total[0]}/${grand.total[1]}</td>
      <td class="bb">${grand.bb}</td>
      <td class="bl">${grand.bl}</td>
      <td>${grandPct.toFixed(0)}%</td>`;
    tbody.appendChild(trTotal);
  }

  // ---------- Export / Import ----------
  function buildExportRows() {
    const sheets = cardSets.map((set) => ({
      name: set.shortName,
      data: set.cards.map((card) => {
        const { bb, bl } = getCount(card.id);
        return {
          ID: card.id,
          Name: card.name,
          Type: card.type || '',
          Alignment: card.alignment || '',
          Rarity: card.rarity || '',
          BB: bb,
          BL: bl,
          Total: bb + bl,
        };
      }),
    }));

    const summary = cardSets.map((set) => {
      const buckets = { Fixed: [0, 0], Common: [0, 0], Uncommon: [0, 0], Rare: [0, 0], Other: [0, 0] };
      let owned = 0, bbSum = 0, blSum = 0;
      set.cards.forEach((card) => {
        const bucket = rarityBucket(card.rarity);
        buckets[bucket][1]++;
        const { bb, bl } = getCount(card.id);
        bbSum += bb;
        blSum += bl;
        if (bb > 0 || bl > 0) { buckets[bucket][0]++; owned++; }
      });
      return {
        Collection: set.shortName,
        Fixed: `${buckets.Fixed[0]}/${buckets.Fixed[1]}`,
        Common: `${buckets.Common[0]}/${buckets.Common[1]}`,
        Uncommon: `${buckets.Uncommon[0]}/${buckets.Uncommon[1]}`,
        Rare: `${buckets.Rare[0]}/${buckets.Rare[1]}`,
        Other: `${buckets.Other[0]}/${buckets.Other[1]}`,
        Total: `${owned}/${set.cards.length}`,
        BB: bbSum,
        BL: blSum,
        '%': set.cards.length ? ((owned / set.cards.length) * 100).toFixed(0) + '%' : '0%',
      };
    });

    return { sheets, summary };
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3200);
  }

  // ---------- Wiring ----------
  function wireEvents() {
    document.getElementById('searchInput').addEventListener('input', renderCardsTable);
    document.getElementById('typeFilter').addEventListener('change', renderCardsTable);
    document.getElementById('alignmentFilter').addEventListener('change', renderCardsTable);
    document.getElementById('rarityFilter').addEventListener('change', renderCardsTable);

    document.getElementById('exportXlsBtn').addEventListener('click', async () => {
      const rows = buildExportRows();
      const res = await window.meccgAPI.exportXlsx(rows);
      if (res.ok) showToast(window.i18n.t('toast_export_xlsx_tpl', { path: res.filePath }));
    });

    document.getElementById('exportJsonBtn').addEventListener('click', async () => {
      const res = await window.meccgAPI.exportJson(collection);
      if (res.ok) showToast(window.i18n.t('toast_export_json_tpl', { path: res.filePath }));
    });

    document.getElementById('importJsonBtn').addEventListener('click', async () => {
      const res = await window.meccgAPI.importJson();
      if (res.ok) {
        collection = res.collection;
        showToast(window.i18n.t('toast_import_json_ok'));
        renderTabs();
        renderHeaderTotal();
        if (currentTabId) renderCardsTable();
        if (document.getElementById('summaryScreen').classList.contains('hidden') === false) {
          renderSummaryView();
        }
      } else if (res.error) {
        showToast(window.i18n.t('toast_import_json_err_tpl', { msg: res.error }));
      }
    });

    document.getElementById('openFolderBtn').addEventListener('click', () => {
      window.meccgAPI.showCollectionFolder();
    });

    document.getElementById('openResetModalBtn').addEventListener('click', openResetModal);

    document.getElementById('languageGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('.lang-btn');
      if (!btn) return;
      setLanguage(btn.dataset.lang);
    });

    // External links (e.g. the councilofelrond.org credit in About) open in the
    // user's default browser instead of navigating this app window. Delegated on
    // document because data-i18n-html elements get their innerHTML replaced on
    // every language switch, which would otherwise drop a direct listener.
    document.addEventListener('click', (e) => {
      const link = e.target.closest('.external-link');
      if (!link) return;
      e.preventDefault();

      // The author's name copies the contact email to the clipboard instead
      // of opening a link.
      if (link.id === 'authorEmailLink') {
        window.meccgAPI.copyToClipboard('fredfruish@gmx.com').then((res) => {
          if (res && res.ok) showToast(window.i18n.t('toast_email_copied'));
        });
        return;
      }

      const href = link.getAttribute('href');
      if (href) window.meccgAPI.openExternal(href);
    });

    // Home / navigation
    document.getElementById('homeCollectionBtn').addEventListener('click', () => showScreen('collection'));
    document.getElementById('homeSummaryBtn').addEventListener('click', () => showScreen('summary'));
    document.getElementById('homeSettingsBtn').addEventListener('click', () => showScreen('settings'));
    document.querySelectorAll('[data-back]').forEach((btn) => {
      btn.addEventListener('click', () => showScreen('home'));
    });
  }

  // ---------- Language ----------
  function applyTranslations() {
    document.documentElement.lang = window.i18n.getLanguage();

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = window.i18n.t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = window.i18n.t(el.dataset.i18nHtml);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = window.i18n.t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', window.i18n.t(el.dataset.i18nAria));
    });

    refreshFilterDefaultLabels();
  }

  function renderLanguageGrid() {
    const grid = document.getElementById('languageGrid');
    const current = window.i18n.getLanguage();
    grid.innerHTML = '';
    window.i18n.LANGUAGES.forEach((l) => {
      const btn = document.createElement('button');
      btn.className = 'btn btn-secondary lang-btn' + (l.code === current ? ' active' : '');
      btn.textContent = l.label;
      btn.dataset.lang = l.code;
      grid.appendChild(btn);
    });
  }

  function setLanguage(lang) {
    if (lang === window.i18n.getLanguage()) return;
    window.i18n.setLanguageInternal(lang);
    window.meccgAPI.saveSettings({ language: lang });

    applyTranslations();
    renderLanguageGrid();

    // Refresh already-rendered dynamic content that carries translated text
    // (card names, reset series list, open card modal, summary view).
    if (currentTabId) renderCardsTable();
    if (!document.getElementById('summaryScreen').classList.contains('hidden')) renderSummaryView();
    if (currentModalCardId) openCardModal(currentModalCardId);
    if (!document.getElementById('resetModal').classList.contains('hidden')) renderResetSeriesList();
  }

  // ---------- Init ----------
  async function init() {
    const data = await window.meccgAPI.loadData();
    cardSets = data.cardSets;
    collection = data.collection || {};
    collectionPath = data.collectionPath;
    buildCardIndex();

    window.i18n.setLanguageInternal((data.settings && data.settings.language) || 'en');
    applyTranslations();

    wireEvents();
    renderHeaderTotal();
    showScreen('home');
  }

  init();
})();
