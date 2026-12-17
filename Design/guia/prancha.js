(() => {
  document.querySelectorAll('[data-icon]').forEach(el =>
    el.insertAdjacentHTML('afterbegin', Loop.icon(el.dataset.icon)));

  const colors = {petroleo:'Petróleo', espuma:'Espuma', nevoa:'Névoa', agua:'Água', ceu:'Céu', coral:'Coral'};
  const surface = getComputedStyle(document.documentElement);
  const status = document.getElementById('color-status');
  let timer;
  for (const [name, label] of Object.entries(colors)) {
    const hex = surface.getPropertyValue('--loop-' + name).trim().toUpperCase();
    const button = document.createElement('button');
    button.className = 'sample';
    button.style.setProperty('--sample', hex);
    button.title = label + ' · ' + hex;
    button.setAttribute('aria-label', 'Copiar ' + label + ' ' + hex);
    button.innerHTML = `<span class="swatch"></span><span>${hex}</span>`;
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(hex);
        status.textContent = 'Cor copiada';
      } catch {
        getSelection().selectAllChildren(button.lastElementChild);
        status.textContent = 'Use Ctrl + C';
      }
      clearTimeout(timer);
      timer = setTimeout(() => status.textContent = 'Clique para copiar', 2500);
    };
    document.querySelector('.samples').append(button);
  }

  const items = [
    { id: 1, time:'10:00', kind:'out', text:'Enviar orçamento revisado', delay:'Atrasado há 2 h' },
    { id: 2, time:'13:30', kind:'in', text:'Aprovação da proposta' },
    { id: 3, time:'16:00', kind:'out', text:'Confirmar prazo de entrega' }
  ];
  const views = {
    compacta: Loop.compact({ alert: true }),
    agenda: Loop.agenda({ items: items.map(item => ({ ...item, dateLabel: 'Hoje' })), dayTitle:'Hoje', shortDate:'17 de dez' }),
    aviso: Loop.alert({item:items[0], date:'Hoje'})
  };
  for (const tide of document.querySelectorAll('.tide')) Loop.setTide(tide, items.length);
  for (const panel of document.querySelectorAll('[data-state]')) {
    panel.innerHTML = views[panel.dataset.state].replaceAll('<h1', '<h2').replaceAll('</h1>', '</h2>');
  }
  document.documentElement.dataset.ready = 'true';
})();
