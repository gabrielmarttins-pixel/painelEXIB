(() => {
  const reminders = [
    ['08:30', 'Já enviou o Desempenho prévio do BOM DIA DF?', ['BOM DIA DF']],
    ['09:45', 'Já enviou o Desempenho prévio do BOM DIA BRASIL?', ['BOM DIA BRASIL']],
    ['13:45', 'Já enviou os Desempenhos prévios do DF1 e do GLOBO ESPORTE?', ['DF1', 'GLOBO ESPORTE']],
    ['17:30', 'Já enviou o Desempenho prévio do BOLETIM DF2?', ['BOLETIM DF2']],
    ['20:00', 'Já enviou o Desempenho prévio do DF2?', ['DF2']]
  ];
  const weekdayPrograms = reminders.flatMap(([, , programs]) => programs);
  const saturdayPrograms = ['DF1', 'GLOBO ESPORTE', 'DF2'];
  const sundayPrograms = ['GLOBO COMUNIDADE'];
  const checklist = document.querySelector('#previasChecklist');
  if (!checklist) return;
  const storageKey = 'globo-df-previas-reminders';
  const clock = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  const balloon = document.createElement('aside');
  balloon.className = 'previas-reminder';
  balloon.setAttribute('aria-label', 'Lembrete de desempenho prévio');
  balloon.hidden = true;
  balloon.innerHTML = `
    <div class="previas-reminder-message">
      <img src="assets/mascote-avisos.png" width="58" height="58" alt="" loading="lazy">
      <p role="status"></p>
    </div>
    <div class="previas-reminder-actions">
      <button class="button primary" type="button">Enviado</button>
      <button class="button secondary" type="button">Adiar</button>
    </div>
  `;
  document.body.append(balloon);
  const message = balloon.querySelector('p');
  const [sent, snooze] = balloon.querySelectorAll('button');
  let state;
  let active;
  let timer;
  let displayedPrograms;

  function renderChecklist(programs) {
    if (programs !== displayedPrograms) {
      displayedPrograms = programs;
      checklist.replaceChildren(...programs.map(program => {
        const label = document.createElement('label');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = program;
        label.append(checkbox, program);
        return label;
      }));
    }
    checklist.querySelectorAll('input').forEach(checkbox => {
      checkbox.checked = state.sent[checkbox.value] === true;
    });
  }

  function readState() {
    try {
      return JSON.parse(localStorage.getItem(storageKey));
    } catch {
      return null;
    }
  }

  function update() {
    clearTimeout(timer);
    const now = new Date();
    const { year, month, day, hour, minute } = Object.fromEntries(
      clock.formatToParts(now).map(({ type, value }) => [type, value])
    );
    const date = `${year}-${month}-${day}`;
    const time = `${hour}:${minute}`;
    const saved = readState();
    if (saved?.date === date) state = saved;
    if (state?.date !== date) state = { date, choices: {}, sent: {} };
    if (!state.sent) {
      state.sent = {};
      reminders.forEach(([scheduled, , programs]) => {
        if (state.choices[scheduled] === 'sent') programs.forEach(program => { state.sent[program] = true; });
      });
    }
    const dayOfWeek = new Date(`${date}T00:00:00Z`).getUTCDay();
    const programs = dayOfWeek === 0 ? sundayPrograms : dayOfWeek === 6 ? saturdayPrograms : weekdayPrograms;
    renderChecklist(programs);

    active = reminders.find(([scheduled, , targets]) => {
      const choice = state.choices[scheduled];
      return scheduled <= time && !(choice > now.getTime())
        && targets.every(program => programs.includes(program))
        && targets.some(program => !state.sent[program]);
    });
    balloon.hidden = !active;
    if (active && message.textContent !== active[1]) message.textContent = active[1];

    const nextMinute = 60000 - now.getTime() % 60000;
    const nextSnooze = Math.min(...Object.values(state.choices)
      .filter(choice => typeof choice === 'number' && choice > now.getTime()));
    timer = setTimeout(update, Math.min(nextMinute, nextSnooze - now.getTime()));
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Keep the choice in memory when storage is unavailable.
    }
    update();
  }

  checklist.addEventListener('change', ({ target }) => {
    if (target.type !== 'checkbox') return;
    state.sent[target.value] = target.checked;
    saveState();
  });
  sent.addEventListener('click', () => {
    if (!active) return;
    active[2].forEach(program => { state.sent[program] = true; });
    delete state.choices[active[0]];
    saveState();
  });
  snooze.addEventListener('click', () => {
    if (!active) return;
    state.choices[active[0]] = Date.now() + 10 * 60000;
    saveState();
  });
  document.addEventListener('visibilitychange', update);
  window.addEventListener('storage', event => {
    if (event.key === storageKey) update();
  });
  update();
})();
