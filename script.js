  // ano dinâmico
  document.getElementById('ano').textContent = new Date().getFullYear();

  // menu mobile
  const toggle = document.getElementById('toggle');
  const menu = document.getElementById('menu');
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', false);
  }));

  // campos de foto: enquanto a imagem não existir, mostra o aviso;
  // quando o arquivo for adicionado, a foto aparece sozinha.
  document.querySelectorAll('.photo-img').forEach(img => {
    const hide = () => { img.style.display = 'none'; };
    if (img.complete && img.naturalWidth === 0) hide(); // já falhou
    img.addEventListener('error', hide);
  });

  // reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .14 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + 'ms';
    io.observe(el);
  });

// --- status aberto/fechado automático (fuso de Brasília) ---
(function(){
  const box = document.getElementById('statusLoja');
  const txt = document.getElementById('statusTexto');
  if(!box || !txt) return;

  const dias = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
  // horário por dia da semana (0=domingo): [abre, fecha] em minutos, ou null se fechado
  function horarioDoDia(d){
    if(d >= 1 && d <= 5) return [8*60, 18*60];   // seg a sex 08h-18h
    if(d === 6)          return [8*60, 12*60];   // sábado 08h-12h
    return null;                                  // domingo fechado
  }
  function agoraBrasilia(){
    const s = new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' });
    return new Date(s);
  }
  function doisDig(n){ return String(n).padStart(2,'0'); }

  function atualizar(){
    const now = agoraBrasilia();
    const d = now.getDay();
    const min = now.getHours()*60 + now.getMinutes();
    const h = horarioDoDia(d);
    const aberto = !!(h && min >= h[0] && min < h[1]);

    if(aberto){
      box.classList.add('aberto'); box.classList.remove('fechado');
      txt.textContent = 'Aberto agora';
      return;
    }
    box.classList.add('fechado'); box.classList.remove('aberto');

    // descobre o próximo dia/horário de abertura
    for(let i=0; i<7; i++){
      const dd = (d + i) % 7;
      const hh = horarioDoDia(dd);
      if(!hh) continue;
      if(i === 0 && min >= hh[0]) continue; // hoje já passou do horário
      const quando = i === 0 ? 'hoje' : (i === 1 ? 'amanhã' : dias[dd]);
      txt.textContent = 'Fechado · abre ' + quando + ' às ' + doisDig(Math.floor(hh[0]/60)) + 'h';
      return;
    }
    txt.textContent = 'Fechado';
  }

  atualizar();
  setInterval(atualizar, 60000); // reavalia a cada minuto
})();
