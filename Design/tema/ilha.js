/* Camada visual. Gera a mesma ilha para a prévia e a prancha da marca.
   As ações são delegadas ao aplicativo hospedeiro por data-action. */
const Loop = (() => {
  const labels = { out: 'Eu prometi', in: 'Aguardo retorno' };
  const directions = { out: 'arrow-up-right', in: 'arrow-down-left' };
  const safe = value => String(value).replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 256 256">${loopIcons[name]}</svg>`;
  const mark = (symbol = false) => `<img src="tema/marca/${symbol ? 'tartaruga' : 'loop'}-mini.svg"
    class="${symbol ? 'turtle' : 'brand'}" alt="Loop"
    width="${symbol ? 40 : 104}" height="${symbol ? 24 : 25}" draggable="false">`;
  const tool = (action, glyph, label, extra = '') => `<button type="button" data-action="${action}"
    class="tool" aria-label="${safe(label)}" title="${safe(label)}" ${extra}>${icon(glyph)}</button>`;
  const shortcut = '<span class="shortcut" aria-hidden="true"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>L</kbd></span>';
  const create = (end = shortcut) => `<div class="create-row">
    <button class="new" data-action="new" aria-keyshortcuts="Control+Shift+L" title="Novo lembrete (Ctrl + Shift + L)">
      ${icon('plus')}Novo lembrete</button>${end}</div>`;
  const shell = `<svg class="shell" aria-hidden="true" width="26" height="22" viewBox="0 0 26 22"
    fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">
    <path class="shell-rim" d="M1.7 14.1C2.8 7.1 6.7 3 13 3s10.2 4.1 11.3 11.1c.4 1.3-.1 2.1-1.6 2.8a27 27 0 0 1-19.4 0c-1.5-.7-2-1.5-1.6-2.8Z"/>
    <path class="shell-plates" d="M4.5 7.1Q8.7 8.6 12.5 12Q16.5 8 21.2 6.7M12.5 12V19"/>
    <path class="shell-check" d="m8.6 11.5 3 3 5.8-6" stroke-width="2"/>
  </svg>`;
  const top = (title, end = '') => `<div class="panel-head">
    ${tool('back', 'arrow-left', 'Voltar à agenda')}<h1>${title}</h1>
    <div class="end">${end}</div></div>`;
  const direction = item => `<span class="direction ${item.kind}">${icon(directions[item.kind])}
    ${labels[item.kind]}</span>`;

  // Quatro períodos iguais. Cada camada percorre um quarto da largura sem emenda.
  function wave(name, top, amplitude, step) {
    const half = step * 2;
    const cycle = `c${step} 0 ${step} ${amplitude} ${half} ${amplitude}s${step} -${amplitude} ${half} -${amplitude}`;
    return `<path class="${name}" d="M0 0V${top}${cycle.repeat(4)}V0Z"/>`;
  }

  function compact({ alert = false } = {}) {
    return `<button type="button" class="compact" data-action="expand" aria-label="Abrir Loop" ${alert ? 'data-alert' : ''}>
      <svg class="edge-rest" width="104" height="7" viewBox="0 0 104 7" aria-hidden="true">
        <path fill="currentColor" d="M0 0H104C95 0 96 7 84 7H20C8 7 9 0 0 0Z"/>
      </svg>
      <svg class="edge-waves" width="104" height="14" viewBox="0 0 104 14" aria-hidden="true">
        ${wave('wave-back', 9, 3.5, 16)}
        ${wave('wave-mid', 6.5, 4, 13)}
        ${wave('wave-front', 5, 3, 18)}
      </svg>
    </button>`;
  }

  function delayLabel(item, now = new Date()) {
    const minutes = Math.floor((now - new Date(item.date + 'T' + item.time)) / 60000);
    if (item.done || !(minutes > 0)) return '';
    const duration = minutes < 60 ? minutes + ' min' :
      minutes < 1440 ? Math.floor(minutes / 60) + ' h' : Math.floor(minutes / 1440) + ' d';
    return 'Atrasado há ' + duration;
  }

  function row(item) {
    const label = safe(item.text);
    return `<li class="entry ${item.kind}" data-id="${item.id}">
      <button class="edit" data-action="edit" title="Editar lembrete">
        <time>${item.time}</time>
        <span class="orbit">${icon(directions[item.kind])}</span>
        <span class="subject"><strong>${label}</strong>
          <span class="meta"><span class="owner">${labels[item.kind]}</span><span class="late">${safe(item.delay || '')}</span></span>
        </span>
      </button>
      <div class="quick" role="group" aria-label="Ações de ${label}">
        <button data-action="snooze" title="Adiar 10 minutos" aria-label="Adiar 10 minutos">${icon('clock-countdown')}Adiar</button>
        ${item.kind === 'in' ? `<button data-action="followup" title="Preparar mensagem de cobrança">${icon('chat-circle-text')}Cobrar</button>` : ''}
      </div>
      <button class="finish" data-action="finish" aria-label="Concluir ${label}" title="Concluir">
        ${shell}
      </button></li>`;
  }

  function featured(item) {
    return `<h1 class="lead-title"><button data-action="edit" title="Editar lembrete">${safe(item.text)}</button></h1>
      ${direction(item)}
      <div class="lead-actions">
        <button class="primary complete" data-action="finish">${shell}Concluir</button>
        <button data-action="snooze" title="Adiar 10 minutos" aria-label="Adiar 10 minutos">${icon('clock-countdown')}Adiar</button>
        ${item.kind === 'in' ? `<button data-action="followup">${icon('chat-circle-text')}Cobrar</button>` : ''}
      </div>`;
  }

  function remaining(items) {
    if (!items.length) return '';
    const rows = items.map((item, i) => {
      const heading = !i || item.date !== items[i-1].date;
      return (heading && item.dateLabel ? `<li class="list-day">${safe(item.dateLabel)}</li>` : '') + row(item);
    }).join('');
    return `<section class="agenda-rest" aria-label="Outros lembretes">
      <div class="rest-head"><h2>Outros lembretes</h2>${tool('top', 'caret-up', 'Voltar ao destaque')}</div>
      <ol class="timeline">${rows}</ol>
    </section>`;
  }

  function setTide(water, count) {
    const level = Math.min(count, 5) * 10;
    if (water.dataset.level === String(level)) return;
    if (water.hasAttribute('data-level')) water.toggleAttribute('data-return');
    water.dataset.level = level;
    water.style.transform = `translateY(${100 - level}%)`;
  }

  function agenda({ items, dayTitle, shortDate, message, filtered = false }) {
    const [first, ...rest] = items;
    const more = rest.length ? `<button class="more" data-action="more">
      <span>Mais ${rest.length}<span class="more-noun"> ${rest.length === 1 ? 'lembrete' : 'lembretes'}</span></span>${icon('caret-down')}</button>` : '';
    const empty = filtered ? 'Nenhum lembrete para este dia.' : 'Nenhum lembrete pendente.';
    return `<div class="agenda-stack">
      <section class="agenda-face" aria-label="Próximo lembrete">
      <div class="panel-head">
        ${mark()}<div class="end">
          ${tool('history', 'clock-counter-clockwise', 'Ver concluídos')}
          ${tool('settings', 'gear-six', 'Aparência da ilha')}
          ${tool('compact', 'caret-up', 'Recolher ilha')}
        </div>
      </div>
      <div class="lead" ${first ? `data-id="${first.id}"` : ''}>
      <div class="datebar">
        <button class="date" data-action="today" title="${shortDate} · Ver todas as pendências">
          ${dayTitle === 'Hoje' ? `<span class="today">Hoje</span><span>${shortDate}</span>` : dayTitle}
        </button>
        <div class="end">
          ${tool('prev', 'caret-left', 'Dia anterior')}
          ${tool('next', 'caret-right', 'Próximo dia')}
        </div>
      </div>
      ${first ? `<div class="deadline">${icon('clock')}<time>${first.time}</time>
        <span class="late">${safe(first.delay || '')}</span></div>` : ''}
      ${first ? featured(first) : `<div class="empty">${mark(true)}<h1>${filtered ? 'Dia livre' : 'Tudo em dia'}</h1><p>${empty}</p></div>`}
      </div>
      ${message ? `<div class="feedback">${icon('check-circle')}${message}
        <button data-action="undo">Desfazer</button></div>` : ''}
      ${create(more)}
      ${filtered ? '<button class="all-days" data-action="today">Ver todos os dias</button>' : ''}
      </section>
      ${remaining(rest)}
    </div>`;
  }

  function capture({ draft, editing }) {
    const active = draft.kind;
    return `${top(editing ? 'Editar lembrete' : 'Novo lembrete', mark(true))}
      <form id="capture" novalidate>
        <label class="field">Lembrete
          <textarea rows="2" name="text" maxlength="280" required aria-describedby="text-error"
            placeholder="Ex. Enviar orçamento revisado">${safe(draft.text)}</textarea>
          <span id="text-error" class="error" role="alert"></span>
        </label>
        <fieldset class="kinds">
          <legend>Quem ficou de dar o retorno?</legend>
          ${Object.entries(labels).map(([kind, label]) => `<label class="kind ${kind}">
            <input type="radio" name="kind" value="${kind}" ${active === kind ? 'checked' : ''}>
            ${icon(directions[kind])}${label}</label>`).join('')}
        </fieldset>
        <div class="when">
          <label class="field">Data
            <input type="date" name="date" required value="${draft.date}" aria-describedby="date-error">
          </label>
          <label class="field">Horário
            <input type="time" name="time" required value="${draft.time}" aria-describedby="date-error">
          </label>
        </div>
        <span class="error" id="date-error" role="alert"></span>
        <div class="actions">
          <button data-action="back" type="button" class="secondary">Cancelar</button>
          <button class="primary" type="submit">${icon('check')}${editing ? 'Salvar' : 'Criar lembrete'}</button>
        </div>
      </form>`;
  }

  function alert({ item, date }) {
    if (!item) return `${top('Avisos')}<div class="empty">${mark(true)}
      <h3>Sem avisos</h3><p>Você concluiu todos os lembretes.</p></div>${create()}`;
    return `<div class="panel-head">${mark()}
       <div class="end">${tool('back', 'x', 'Fechar aviso')}</div></div>
      <div class="alert-body ${item.kind}" data-id="${item.id}">
        <div class="alert-time"><span class="ring">${icon('bell-simple-ringing')}</span>
          <span class="due-date">${date} às ${item.time}</span><span class="late">${safe(item.delay || '')}</span></div>
        <h1>${safe(item.text)}</h1>${direction(item)}
        <div class="actions">
          <button class="secondary" data-action="snooze">${icon('clock-countdown')}Adiar 10 min</button>
          <button class="primary" data-action="finish">${icon('check')}Concluir</button>
        </div>
      </div>`;
  }

  function followup({ text }) {
    return `${top('Cobrar retorno', mark(true))}
      <label class="field followup">Mensagem
        <textarea rows="5" name="message" aria-describedby="copy-status">${safe(text)}</textarea>
      </label>
      <p id="copy-status" class="copy-status" role="status">Revise o texto e copie para a conversa.</p>
      <div class="actions">
        <button class="secondary" data-action="back">Voltar</button>
        <button class="primary" data-action="copy" ${text.trim() ? '' : 'disabled'}>${icon('copy-simple')}Copiar texto</button>
      </div>`;
  }

  function history({ items }) {
    return `${top('Concluídos', mark(true))}${items.length ? `<ul class="history">
      ${items.map(item => `<li data-id="${item.id}" class="${item.kind}">
        ${icon('check-circle')}<div><strong>${safe(item.text)}</strong>
        <small>${item.dateLabel} às ${item.time}</small></div>
        ${tool('restore', 'arrow-counter-clockwise', 'Reabrir ' + item.text)}</li>`).join('')}</ul>` :
      `<div class="empty">${mark(true)}<h3>Nada concluído ainda</h3>
        <p>Use o círculo ao lado do lembrete para concluir.</p></div>`}
      <button data-action="back" class="secondary wide">Voltar à agenda</button>`;
  }

  function settings({ theme }) {
    return `${top('Aparência da ilha', mark(true))}
      <div class="modes">
        ${['escuro', 'claro'].map(mode => `<button data-action="theme" data-value="${mode}"
          aria-pressed="${theme === mode}">
          <span class="preview-mark" data-loop="${mode}" aria-hidden="true">${mark(true)}</span>
          ${mode === 'escuro' ? 'Escuro' : 'Claro'}
          ${theme === mode ? icon('check-circle') : ''}</button>`).join('')}
      </div>
      <button class="secondary wide" data-action="back">Voltar à agenda</button>`;
  }

  return { compact, agenda, capture, alert, followup, history, settings, icon, mark, delayLabel, setTide };
})();
