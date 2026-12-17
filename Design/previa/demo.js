/* Simulação local. Os prazos seguem o relógio do computador.
   A cópia é manual. Recarregar restaura os exemplos. */
(() => {
  const root = document.documentElement;
  const panel = document.querySelector('#ilha');
  const edge = panel.closest('.loop-edge');
  edge.insertAdjacentHTML('afterbegin', Loop.compact());
  const handle = edge.querySelector('.compact');
  handle.setAttribute('aria-controls', panel.id);
  const dock = document.querySelector('.dock');
  const sceneToggle = dock.querySelector('[data-scene-toggle]');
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
  let items = [
    { id: 1, date: start, time: '10:00', kind: 'out', text: 'Enviar orçamento revisado' },
    { id: 2, date: start, time: '13:30', kind: 'in', text: 'Aprovação da proposta' },
    { id: 3, date: start, time: '16:00', kind: 'out', text: 'Confirmar prazo de entrega' }
  ];
  const views = ['agenda','compacta','captura','aviso','aparencia','historico'];
  const query = new URLSearchParams(location.search);
  if (query.get('ilha') === 'clara') root.dataset.loop = 'claro';
  let state = 'agenda', date = start, id = 3, undo, draft, motion = true, timer;
  let filtered = false;
  let currentAlert, followupText, hoverTimer, interrupted;
  let alerts = [];
  let lastCheck = Math.floor(Date.now() / 60000) * 60000 - 1;
  const pending = () => items.filter(i => !i.done).sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time));
  // A ordem local AAAA-MM-DD + HH:MM coloca os vencidos antes dos futuros.
  const agendaItems = () => pending().filter(i => !filtered || i.date === date);
  const agendaDate = () => filtered ? date : pending()[0]?.date || start;
  const dateLabel = value => [start, day(start, -1), day(start, 1)].includes(value)
    ? title(value) : short(value);
  const getDemoDraft = selected => {
    const later = new Date(Date.now() + 60 * 60000);
    return {
      kind: 'out', time: date === start ? clock(later) : '11:00',
      date: date === start ? key(later) : date,
      text: selected ? selected.substring(0, 280) : ''
    };
  };
  const alertDate = item => item?.date === start ? 'Hoje' : item ? short(item.date) : '';

  function syncSignal() {
    const signal = panel.inert && Boolean(currentAlert || alerts.length);
    handle.toggleAttribute('data-alert', signal);
    handle.setAttribute('aria-label', signal ? 'Abrir Loop, novo aviso' : 'Abrir Loop');
    const activeView = panel.inert ? (signal ? 'aviso' : 'compacta') : state;
    dock.querySelectorAll('[data-view]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.view === activeView)));
    if (signal) status.textContent = 'Novo aviso no Loop';
  }

  function queueAlert(item) {
    if (!item || item === currentAlert || alerts.includes(item)) return;
    alerts.push(item);
    syncSignal();
  }

  // O aviso aguarda na aba até a pessoa abrir a ilha, sem interromper a digitação.
  function reveal(focus = false) {
    if (alerts.length && state !== 'aviso') {
      open('aviso', null, focus ? '[data-action=back]' : undefined);
    } else setClosed(false, { focus });
  }

  function previewAlert() {
    const item = currentAlert || alerts[0] || agendaItems()[0] || pending()[0];
    if (!item) return open('aviso');
    queueAlert(item);
    setClosed(true);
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
        historico: 'Concluídos', aparencia: 'Aparência da ilha', cobranca: 'Cobrar retorno'})[state];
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

  function setScene(scene) {
    root.dataset.scene = scene;
    const night = scene === 'noite';
    const layer = document.querySelector('.layer');
    layer.src = 'tema/arte/enseada' + (night ? '-noite' : '') + '.webp';
    sceneToggle.innerHTML = Loop.icon(night ? 'sun' : 'moon-stars');
    sceneToggle.title = night ? 'Ver paisagem diurna' : 'Ver paisagem noturna';
    sceneToggle.setAttribute('aria-label', sceneToggle.title);
  }

  function render(next, {focus, animate = true, message = '', closed = false} = {}) {
    clearTimeout(timer);
    const wasClosed = panel.inert;
    if (state === 'aviso' && next !== 'aviso') {
      currentAlert = null;
      if (interrupted && next === 'agenda') {
        state = interrupted.state;
        panel.dataset.state = state;
        panel.replaceChildren(...interrupted.nodes);
        interrupted = null;
        setClosed(false);
        panel.querySelector('textarea').focus({ preventScroll: true });
        return;
      }
      interrupted = null;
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
      cobranca: () => Loop.followup({ text: followupText }),
      historico: () => Loop.history({ items: items.filter(i => i.done)
        .map(i => ({ ...i, dateLabel: short(i.date) })) }),
      aparencia: () => Loop.settings({ theme, motion })
    };
    panel.dataset.state = state;
    panel.innerHTML = layouts[state]();
    panel.scrollTop = 0;
    setClosed(closed);
    if (message) status.textContent = message;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!wasClosed && !closed && motion && animate && !reduced && panel.animate) {
      panel.animate([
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
      draft = getDemoDraft(selected ?? 'Enviar a proposta com o frete atualizado');
      focus = 'textarea';
    }
    if (view === 'aviso') {
      if (state === 'captura' || state === 'cobranca') {
        interrupted = { state, nodes: Array.from(panel.childNodes) };
      }
      currentAlert = alerts.shift() || agendaItems()[0] || pending()[0];
    }
    render(view, { focus });
  }

  // Atualiza o relógio sem recriar os campos em edição ou interromper o teclado.
  function updateTime() {
    const now = new Date();
    // Inclui prazos que passaram enquanto a janela estava em segundo plano.
    for (const item of pending()) {
      const due = Date.parse(item.date + 'T' + item.time);
      if (due > lastCheck && due <= now) queueAlert(item);
    }
    lastCheck = now.getTime();
    if (key(now) !== start) {
      if (!filtered) date = key(now);
      start = key(now);
      if (state === 'agenda') render('agenda', { animate:false, closed:panel.inert });
    }
    if (state === 'aviso' && currentAlert) {
      const day = panel.querySelector('.due-date > span');
      day.textContent = alertDate(currentAlert);
      day.classList.toggle('today', day.textContent === 'Hoje');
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

  function commit(replacement, message) {
    const before = items, previousDate = date, wasFiltered = filtered;
    const previousAlerts = currentAlert ? [currentAlert, ...alerts] : [...alerts];
    undo = () => {
      items = before;
      date = previousDate;
      filtered = wasFiltered;
      alerts = [...new Set([...previousAlerts, ...alerts.filter(item => items.includes(item))])];
    };
    filtered = false;
    date = start;
    items = replacement;
    // Uma edição só do texto mantém o aviso. Conclusão e mudança de prazo o retiram.
    alerts = alerts.map(old => items.find(item => !item.done && item.id === old.id &&
      item.date === old.date && item.time === old.time)).filter(Boolean);
    const now = new Date();
    const changed = items.find((item, index) => item !== before[index]);
    if (changed && !changed.done && changed.date === key(now) && changed.time === clock(now)) queueAlert(changed);
    render('agenda', { message, animate: false, focus: '.new' });
  }

  const actions = {
    compact: () => setClosed(true, { focus:true }),
    back: () => render('agenda', { focus: '.new' }),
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
      commit(items.map(i => i === item ? { ...i, done: true } : i), 'Lembrete concluído');
    },
    restore: item => {
      commit(items.map(i => i === item ? { ...i, done: false } : i), 'Lembrete reaberto');
    },
    snooze: item => {
      const later = new Date(Math.max(Date.now(), Date.parse(item.date + 'T' + item.time)));
      later.setMinutes(later.getMinutes()+10);
      const nextDate = key(later), time = clock(later);
      commit(items.map(i => i === item ? { ...i, date: nextDate, time } : i), 'Adiado para ' + time);
    },
    followup: item => {
      followupText = `Olá! Você tem alguma atualização sobre “${item.text}”? Quando puder, me dê um retorno, por favor.`;
      render('cobranca', { focus:'textarea' });
    },
    copy: async () => {
      const field = panel.querySelector('textarea');
      const note = panel.querySelector('#copy-status');
      const text = field.value.trim();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        if (field.value.trim() === text) note.textContent = 'Texto copiado.';
      } catch {
        field.select();
        note.textContent = 'Pressione Ctrl + C para copiar o texto selecionado.';
      }
    },
    undo: () => { undo?.(); undo = null; render('agenda', { focus:'.new', animate:false }); },
    theme: (_, button) => {
      root.dataset.loop = button.dataset.value;
      render('aparencia', { animate:false, focus: '[aria-pressed=true]' });
    },
    motion: () => {
      motion = !motion;
      root.classList.toggle('reduce', !motion);
      render('aparencia', { animate:false, focus:'.switch' });
    }
  };
  function scrollAgenda(section, target) {
    panel.querySelector(target).focus({ preventScroll:true });
    panel.scrollTo({ top: panel.querySelector(section).offsetTop,
      behavior: motion && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
  }
  function shiftDay(action, next) {
    filtered = action !== 'today';
    date = next;
    render('agenda', { animate:false, focus:`[data-action="${action}"]` });
  }

  panel.addEventListener('click', event => {
    const button = event.target.closest('[data-action], button[type=submit]');
    if (!button) return;
    if (button.type === 'submit' && button.form) {
      event.preventDefault();
      button.form.requestSubmit(button);
    } else {
      const item = items.find(i => i.id === Number(button.closest('[data-id]')?.dataset.id));
      actions[button.dataset.action](item, button);
    }
    // Um painel mais curto pode deixar o cursor parado abaixo dele após o clique.
    if (event.pointerType === 'mouse' && !panel.inert) {
      const gap = event.clientY - edge.getBoundingClientRect().bottom;
      if (gap >= 0) edge.style.setProperty('--reach', Math.ceil(gap + 1) + 'px');
    }
  });
  panel.addEventListener('pointerenter', () => edge.style.removeProperty('--reach'));
  edge.addEventListener('click', event => {
    if (event.target === edge && !panel.inert) setClosed(true);
  });
  panel.addEventListener('input', event => {
    if (state !== 'cobranca') return;
    const empty = !event.target.value.trim();
    panel.querySelector('[data-action=copy]').disabled = empty;
    panel.querySelector('#copy-status').textContent = empty ? 'Escreva a mensagem.' : 'Revise o texto e copie para a conversa.';
  });

  panel.addEventListener('submit', event => {
    event.preventDefault();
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
      commit(items.map(i => i.id === draft.id ? { ...draft, ...values } : i), 'Alterações salvas');
    } else {
      commit([...items, { ...values, id: ++id }], 'Lembrete criado');
    }
  });

  dock.querySelectorAll('[data-icon]').forEach(el =>
    el.insertAdjacentHTML('afterbegin', Loop.icon(el.dataset.icon)));
  dock.addEventListener('click', event => {
    const choice = event.target.closest('[data-view]');
    if (choice?.dataset.view === 'aviso') previewAlert();
    else if (choice) open(choice.dataset.view);
    if (event.target.closest('[data-scene-toggle]')) setScene(root.dataset.scene === 'dia' ? 'noite' : 'dia');
  });
  document.addEventListener('click', event => {
    if (panel.inert || edge.contains(event.target) || dock.contains(event.target) ||
        event.target.closest('.skip-link')) return;
    open('compacta');
  }, true);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateTime();
  });
  document.addEventListener('keydown', event => {
    if (event.isComposing || event.repeat) return;
    if (event.key === 'Escape' && !panel.inert) {
      event.preventDefault();
      if (state === 'agenda') actions.compact();
      else actions.back();
    }
    if (event.ctrlKey && event.shiftKey && event.code === 'KeyL') {
      event.preventDefault();
      if (state === 'captura') {
        setClosed(false);
        panel.querySelector('textarea').focus();
      } else open('captura', window.getSelection()?.toString().trim() || '');
    }
    if (!panel.inert && event.ctrlKey && event.key === 'Enter' && state === 'captura') {
      event.preventDefault();
      panel.querySelector('form').requestSubmit();
    }
  });

  setScene(query.get('fundo') === 'noite' ? 'noite' : 'dia');
  const initial = query.get('estado');
  if (views.includes(initial) && initial !== 'compacta') open(initial);
  else render('agenda', { closed: true });
  tick();
  if (initial === 'ondas') previewAlert();
  root.dataset.ready = 'true';
})();
