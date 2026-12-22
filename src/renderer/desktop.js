// Estado da ilha. Persistência, janela e atalho ficam no processo principal.
(async () => {
  const desktop = window.desktop;
  const initial = await desktop.load();
  const root = document.documentElement;
  const panel = document.querySelector('#ilha');
  const edge = panel.closest('.loop-edge');
  const frame = panel.closest('.island-frame');
  const tide = frame.querySelector('.tide');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  edge.insertAdjacentHTML('afterbegin', Loop.compact());
  const handle = edge.querySelector('.compact');
  handle.setAttribute('aria-controls', panel.id);
  const status = document.querySelector('#status');
  const pad = n => String(n).padStart(2, '0');
  const clock = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
  const key = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const fromDate = s => new Date(s + 'T12:00');
  const day = (date, by) => {
    const d = fromDate(date);
    d.setDate(d.getDate() + by);
    return key(d);
  };
  let start = key(new Date());
  const title = date => date === start ? 'Hoje' : date === day(start, 1) ? 'Amanhã' :
    date === day(start, -1) ? 'Ontem' : ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][fromDate(date).getDay()];
  const short = date => {
    const d = fromDate(date);
    const month = d.toLocaleString('pt-BR', { month: 'short' }).replace('.', '');
    return d.getDate() + ' de ' + month + (date.slice(0,4) !== start.slice(0,4) ? ' ' + d.getFullYear() : '');
  };
  let items = initial.items;
  root.dataset.loop = initial.theme;
  let state = 'agenda', date = start, id = items.reduce((max, item) => Math.max(max, item.id), 0);
  let undo, draft, timer, saving = false;
  let filtered = false;
  let currentAlert, hoverTimer, interruptedDraft;
  let alerts = [];
  const pending = () => items.filter(i => !i.done).sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time));
  // A ordem local AAAA-MM-DD + HH:MM coloca os vencidos antes dos futuros.
  const agendaItems = () => pending().filter(i => !filtered || i.date === date);
  const agendaDate = () => filtered ? date : pending()[0]?.date || start;
  const dateLabel = value => [start, day(start, -1), day(start, 1)].includes(value)
    ? title(value) : short(value);
  const newDraft = selected => {
    const later = new Date(Date.now() + 60 * 60000);
    return {
      kind: 'out', time: date === start ? clock(later) : '11:00',
      date: date === start ? key(later) : date,
      text: selected ? selected.slice(0, 280).replace(/[\uD800-\uDBFF]$/, '') : ''
    };
  };
  const alertDate = item => item?.date === start ? 'Hoje' : item ? short(item.date) : '';

  function syncSignal() {
    const signal = panel.inert && Boolean(currentAlert || alerts.length);
    handle.toggleAttribute('data-alert', signal);
    handle.setAttribute('aria-label', signal ? 'Abrir Loop, novo aviso' : 'Abrir Loop');
    if (signal) status.textContent = 'Novo aviso no Loop';
    resize();
  }

  // A região nativa acompanha a parte útil da ilha, não o retângulo do WebView.
  let previousSize = '';
  function resize() {
    const target = panel.inert ? handle : edge;
    const extra = panel.inert ? 0 : parseInt(edge.style.getPropertyValue('--reach'), 10) || 0;
    const width = target.offsetWidth, height = target.offsetHeight + extra;
    const size = width + 'x' + height;
    if (size !== previousSize && width && height) {
      previousSize = size;
      desktop.region(width, height, panel.inert);
    }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(edge);
  observer.observe(handle);

  function refreshAlerts(now = new Date()) {
    alerts = pending().filter(item => !item.dismissed && item.id !== currentAlert?.id &&
      Date.parse(item.date + 'T' + item.time) <= now.getTime());
    syncSignal();
  }

  // O aviso aguarda na aba até a pessoa abrir a ilha, sem interromper a digitação.
  function reveal(focus = false) {
    if (alerts.length && state !== 'aviso') {
      open('aviso', null, focus ? '[data-action=back]' : undefined);
    } else setClosed(false, { focus });
  }

  // A aba e o painel compartilham a mesma área, inclusive o espaço entre eles.
  // Recolher mantém o formulário, a seleção e a rolagem intactos.
  function setClosed(closed, { focus = false } = {}) {
    clearTimeout(hoverTimer);
    edge.style.removeProperty('--reach');
    edge.toggleAttribute('data-closed', closed);
    panel.inert = closed;
    if (!closed && state === 'agenda') panel.scrollTop = 0;
    handle.setAttribute('aria-expanded', String(!closed));
    status.textContent = closed ? 'Loop recolhido no topo' :
      ({agenda: 'Agenda de lembretes', captura: 'Captura', aviso: 'Aviso',
        historico: 'Concluídos', aparencia: 'Aparência da ilha'})[state];
    syncSignal();
    if (focus) (closed ? handle : panel).focus({ preventScroll: true });
  }

  edge.addEventListener('pointerenter', event => {
    clearTimeout(hoverTimer);
    if (!panel.inert || event.pointerType !== 'mouse' || event.buttons) return;
    hoverTimer = setTimeout(reveal, 80);
  });
  edge.addEventListener('pointerleave', event => {
    clearTimeout(hoverTimer);
    if (event.pointerType === 'mouse' && !panel.inert) setClosed(true);
  });
  handle.addEventListener('pointerdown', () => clearTimeout(hoverTimer));
  handle.addEventListener('click', event => reveal(event.detail === 0));

  function updateTide() {
    const count = items.filter(item => !item.done && item.date === start).length;
    Loop.setTide(tide, count);
  }

  function render(next, {focus, animate = true, message = '', closed = false} = {}) {
    clearTimeout(timer);
    updateTide();
    const wasClosed = panel.inert;
    if (state === 'aviso' && next !== 'aviso') {
      currentAlert = null;
      if (interruptedDraft && next === 'agenda') {
        state = 'captura';
        panel.dataset.state = state;
        panel.replaceChildren(...interruptedDraft);
        interruptedDraft = null;
        setClosed(false);
        panel.querySelector('textarea').focus({ preventScroll: true });
        return;
      }
      interruptedDraft = null;
    }
    state = next;
    const now = new Date();
    const data = agendaItems().map(item => ({ ...item, dateLabel: dateLabel(item.date), delay: Loop.delayLabel(item, now) }));
    const shown = data[0]?.date || date;
    const theme = root.dataset.loop;
    const layouts = {
      agenda: () => Loop.agenda({ items: data, dayTitle: dateLabel(shown), shortDate: short(shown), message, filtered }),
      captura: () => Loop.capture({ draft, editing: Boolean(draft.id) }),
      aviso: () => Loop.alert({ item: currentAlert && { ...currentAlert, delay: Loop.delayLabel(currentAlert, now) },
        date: alertDate(currentAlert) }),
      historico: () => Loop.history({ items: items.filter(i => i.done)
        .map(i => ({ ...i, dateLabel: short(i.date) })) }),
      aparencia: () => Loop.settings({ theme })
    };
    panel.dataset.state = state;
    panel.innerHTML = layouts[state]();
    panel.scrollTop = 0;
    setClosed(closed);
    if (message) status.textContent = message;

    if (!wasClosed && !closed && animate && !reducedMotion.matches && frame.animate) {
      frame.animate([
        { transform: 'translateY(-5px) scale(.98, .96)', opacity: .5 },
        { transform: 'none', opacity: 1 }
      ], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' });
      panel.querySelector('.ring')?.animate([
        { transform: 'rotate(-18deg)' }, { transform: 'rotate(15deg)' },
        { transform: 'rotate(-9deg)' }, { transform: 'none' }
      ], { duration: 420, easing: 'ease-in-out' });
    }
    if (focus) (panel.querySelector(focus) || panel).focus({ preventScroll:true });
    if (message) {
      timer = setTimeout(() => {
        const note = panel.querySelector('.feedback');
        if (note?.contains(document.activeElement)) panel.focus({ preventScroll: true });
        note?.remove();
        undo = null;
      }, 5200);
    }
  }

  function open(view, selected, focus) {
    if (view === 'compacta') return setClosed(true);
    if (view === 'captura') {
      draft = newDraft(selected || '');
      focus = 'textarea';
    }
    if (view === 'aviso') {
      if (state === 'captura') {
        interruptedDraft = Array.from(panel.childNodes);
      }
      currentAlert = alerts.shift();
    }
    render(view, { focus });
  }

  // Atualiza o relógio sem recriar os campos em edição ou interromper o teclado.
  function updateTime() {
    const now = new Date();
    refreshAlerts(now);
    if (key(now) !== start) {
      if (!filtered) date = key(now);
      start = key(now);
      if (state === 'agenda') render('agenda', { animate:false, closed:panel.inert });
      else updateTide();
    }
    if (state === 'aviso' && currentAlert) {
      panel.querySelector('.due-date').textContent = alertDate(currentAlert) + ' às ' + currentAlert.time;
    }
    for (const node of panel.querySelectorAll('[data-id] .late')) {
      const item = items.find(i => i.id === Number(node.closest('[data-id]').dataset.id));
      node.textContent = Loop.delayLabel(item, now);
    }
  }
  function tick() {
    updateTime();
    setTimeout(tick, 60000 - Date.now() % 60000);
  }

  async function persist(next, theme = root.dataset.loop) {
    if (saving) return false;
    saving = true;
    try {
      await desktop.save({ items: next, theme });
      return true;
    } catch {
      panel.querySelector('.storage-error')?.remove();
      const error = document.createElement('p');
      error.className = 'storage-error';
      error.setAttribute('role', 'alert');
      error.textContent = 'Não foi possível salvar no computador. Tente novamente.';
      panel.prepend(error);
      return false;
    } finally { saving = false; }
  }

  async function commit(replacement, message) {
    if (!await persist(replacement)) return;
    undo = { items, date, filtered };
    filtered = false;
    date = start;
    items = replacement;
    render('agenda', { message, animate: false, focus: '.new', closed: panel.inert });
    refreshAlerts();
  }

  async function back() {
    if (state === 'aviso' && currentAlert) {
      const next = items.map(i => i === currentAlert ? { ...i, dismissed: true } : i);
      if (!await persist(next)) return;
      items = next;
    }
    render('agenda', { focus: '.new', closed: panel.inert });
    refreshAlerts();
  }

  const actions = {
    compact: () => setClosed(true, { focus:true }),
    back,
    history: () => render('historico', { focus: '[data-action=back]' }),
    settings: () => render('aparencia', { focus: '[data-action=back]' }),
    new: () => open('captura', ''),
    edit: item => { draft = { ...item }; render('captura', { focus:'textarea' }); },
    prev: () => shiftDay('prev', day(agendaDate(), -1)),
    next: () => shiftDay('next', day(agendaDate(), 1)),
    today: () => shiftDay('today', start),
    more: () => scrollAgenda('.agenda-rest', '[data-action=top]'),
    top: () => scrollAgenda('.agenda-face', '.lead-title button'),
    finish: item => {
      return commit(items.map(i => i === item ? { ...i, done: true } : i), 'Lembrete concluído');
    },
    restore: item => {
      return commit(items.map(i => i === item ? { ...i, done: false, dismissed: false } : i), 'Lembrete reaberto');
    },
    snooze: item => {
      const later = new Date(Math.max(Date.now(), Date.parse(item.date + 'T' + item.time)));
      later.setMinutes(later.getMinutes()+10);
      const nextDate = key(later), time = clock(later);
      return commit(items.map(i => i === item ? { ...i, date: nextDate, time, dismissed: false } : i), 'Adiado para ' + time);
    },
    undo: async () => {
      const previous = undo;
      if (!previous || !await persist(previous.items)) return;
      ({ items, date, filtered } = previous);
      undo = null;
      render('agenda', { focus: '.new', animate: false, closed: panel.inert });
      refreshAlerts();
    },
    theme: async (_, button) => {
      if (!await persist(items, button.dataset.value)) return;
      root.dataset.loop = button.dataset.value;
      render('aparencia', { animate:false, focus: '[aria-pressed=true]' });
    }
  };
  function scrollAgenda(section, target) {
    panel.querySelector(target).focus({ preventScroll:true });
    panel.scrollTo({ top: panel.querySelector(section).offsetTop,
      behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }
  function shiftDay(action, next) {
    filtered = action !== 'today';
    date = next;
    render('agenda', { animate:false, focus:`[data-action="${action}"]` });
  }

  panel.addEventListener('click', async event => {
    const button = event.target.closest('[data-action], button[type=submit]');
    if (!button || saving) return;
    if (button.type === 'submit' && button.form) {
      event.preventDefault();
      button.form.requestSubmit(button);
    } else {
      const item = items.find(i => i.id === Number(button.closest('[data-id]')?.dataset.id));
      await actions[button.dataset.action](item, button);
    }
    // Um painel mais curto pode deixar o cursor parado abaixo dele após o clique.
    if (event.pointerType === 'mouse' && !panel.inert) {
      const gap = event.clientY - edge.getBoundingClientRect().bottom;
      if (gap >= 0) {
        edge.style.setProperty('--reach', Math.ceil(gap + 1) + 'px');
        resize();
      }
    }
  });
  panel.addEventListener('pointerenter', () => {
    edge.style.removeProperty('--reach');
    resize();
  });
  edge.addEventListener('click', event => {
    if (event.target === edge && !panel.inert) setClosed(true);
  });
  panel.addEventListener('submit', event => {
    event.preventDefault();
    if (saving) return;
    const form = event.target;
    const fields = form.elements;
    const values = Object.fromEntries(new FormData(form));
    values.text = values.text.trim();
    const errors = [
      [fields.text, 'text-error', !values.text && 'Escreva o que precisa lembrar.'],
      [fields.date, 'date-error', (!values.date || !fields.date.validity.valid ||
        values.date.length !== 10) && 'Escolha uma data válida.'],
      [fields.time, 'date-error', !values.time && 'Escolha um horário.']
    ];
    form.querySelectorAll('.error').forEach(msg => msg.textContent = '');
    let first;
    errors.forEach(([field, target, error]) => {
      field.setAttribute('aria-invalid', String(Boolean(error)));
      if (error) {
        first ||= field;
        document.getElementById(target).textContent ||= error;
      }
    });
    if (first) return first.focus();
    if (draft.id) {
      if (values.date !== draft.date || values.time !== draft.time) values.dismissed = false;
      commit(items.map(i => i.id === draft.id ? { ...draft, ...values } : i), 'Alterações salvas');
    } else {
      commit([...items, { ...values, id: ++id }], 'Lembrete criado');
    }
  });

  desktop.onOpen(({ view, text }) => {
    if (saving) return;
    if (view === 'capture') {
      if (state === 'captura' && (draft.id || panel.querySelector('textarea').value.trim())) {
        setClosed(false);
        panel.querySelector('textarea').focus();
        return;
      }
      date = start;
      open('captura', text);
      if (!text || text.length > 280) {
        const hint = document.createElement('p');
        hint.className = 'capture-hint';
        hint.textContent = text ? 'Usamos os primeiros 280 caracteres.' : 'Digite ou cole o texto do lembrete.';
        panel.querySelector('textarea').after(hint);
      }
    } else {
      reveal(true);
    }
  });
  desktop.onCollapse(() => { if (!panel.inert) setClosed(true); });
  desktop.onResume(updateTime);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateTime();
  });
  document.addEventListener('keydown', event => {
    if (event.isComposing || event.repeat || saving) return;
    if (event.key === 'Escape' && !panel.inert) {
      event.preventDefault();
      if (state === 'agenda') actions.compact();
      else actions.back();
      return;
    }
    if (!panel.inert && event.ctrlKey && event.key === 'Enter' && state === 'captura') {
      event.preventDefault();
      panel.querySelector('form').requestSubmit();
    }
  });

  render('agenda', { closed: true });
  tick();
})().catch(() => {
  document.querySelector('.loop-edge').remove();
  const message = document.createElement('p');
  message.className = 'startup-error';
  message.textContent = 'O Loop não conseguiu abrir os lembretes. Feche pela bandeja e tente novamente.';
  document.body.append(message);
  window.desktop.region(480, 140);
});
