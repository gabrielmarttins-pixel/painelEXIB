(() => {
const weekdayNews = [
  { name: 'BOM DIA DF', start: '06:00', production: '02:20:00', notes: '', _default: true },
  { name: 'DF1', start: '11:45', production: '01:05:00', notes: '', _default: true },
  { name: 'GLOBO ESPORTE', start: '13:00', production: '00:18:00', notes: '', _default: true },
  { name: 'DF2', start: '19:00', production: '00:30:00', notes: '', _default: true }
];

const strategyPrograms = {
  weekday: ['Edição Especial', 'Sessão da Tarde', 'Vale a Pena Ver de Novo', 'Novela I', 'Novela II'],
  saturday: ['Edição Especial', 'Sessão de Sábado', 'Caldeirão', 'Novela I', 'Novela II'],
  sunday: ['Temperatura Máxima', 'Em Família', 'Domingão com Huck']
};

const wednesdayNote = {
  subject: 'Previsão do Globo Comunidade',
  text: 'Enviar a previsão do GCO. Verificar produção e horário de entrada no GradeWeb.',
  category: 'Grade',
  _default: true
};

const globoComunidadeWeekday = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  timeZone: 'America/Sao_Paulo'
});

function isGloboComunidadeNoticeDay(date = new Date()) {
  return ['Wed', 'Thu'].includes(globoComunidadeWeekday.format(date));
}

const fridayProgram = {
  name: 'GLOBO COMUNIDADE',
  start: '',
  duration: '',
  ids: '',
  status: 'Em preparação',
  _default: true
};

const emergencyBreakNote = {
  subject: 'Atualizar break de emergência',
  text: 'Atualizar junto ao Mestre Íon o break de emergência',
  category: 'Rotina',
  _default: true
};

const brasiliaDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric'
});

function isEmergencyBreakNoticeDay(date = new Date()) {
  const { year, month, day } = Object.fromEntries(
    brasiliaDate.formatToParts(date).map(({ type, value }) => [type, Number(value)])
  );
  return new Date(Date.UTC(year, month, 0)).getUTCDate() - day < 7;
}

function moveEmergencyBreakNotice(data) {
  const highlights = data.highlights || [];
  const legacy = highlights.find(item => item.title === emergencyBreakNote.subject);
  if (!legacy) return data;
  const notes = data.notes || [];
  return {
    ...data,
    highlights: highlights.filter(item => item.title !== emergencyBreakNote.subject),
    notes: notes.some(item => item.subject === emergencyBreakNote.subject) ? notes : [
      ...notes,
      { ...emergencyBreakNote, id: legacy.id, text: legacy.details || emergencyBreakNote.text, category: legacy.category || emergencyBreakNote.category, _default: false }
    ]
  };
}

window.GloboDefaults = {
  weekdayNews,
  strategyPrograms,
  wednesdayNote,
  isGloboComunidadeNoticeDay,
  fridayProgram,
  emergencyBreakNote,
  isEmergencyBreakNoticeDay,
  moveEmergencyBreakNotice
};
})();
