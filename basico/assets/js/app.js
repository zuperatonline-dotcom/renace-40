/* ════════════════════════════════════════════════════════════
   Renace 40+ — lógica de la app (JS puro, sin dependencias)
   Todo se guarda en el teléfono (localStorage). No hay servidor.
   Los textos y videos editables están en datos.js y config.js.
   ════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ═══════════ utilidades ═══════════ */
  const $ = (s, c) => (c || document).querySelector(s);
  const app = $("#app");
  const D = DATOS;
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const pad = n => String(n).padStart(2, "0");
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const num1 = n => (Math.round(n * 10) / 10).toFixed(1).replace(".", ",");

  const ES_PREMIUM = String(typeof PLAN === "string" ? PLAN : "basico").toLowerCase() === "premium";
  const META_VASOS = (typeof VASOS_META === "number" && VASOS_META > 0) ? VASOS_META : 8;
  const COMIDA_DEF = (typeof PRIMERA_COMIDA_DEFECTO === "string" && /^\d{2}:\d{2}$/.test(PRIMERA_COMIDA_DEFECTO)) ? PRIMERA_COMIDA_DEFECTO : "08:00";
  const TOTAL_SEMANAS = D.semanas.length;
  const TOTAL_DIAS = TOTAL_SEMANAS * 7;

  /* ═══════════ almacenamiento (localStorage) ═══════════ */
  const K = {
    perfil: "r40.perfil",   // { inicio, nombre, avisoOk, comuVista, primeraComida }
    ayuno:  "r40.ayuno",    // { activo:{inicio,meta}|null, historial:[{inicio,fin,meta}] }
    dias:   "r40.dias",     // { "AAAA-MM-DD": { agua, ayuno, rutina, caminata, leccion } }
    peso:   "r40.peso",     // [ { f:"AAAA-MM-DD", kg } ]
    reto:   "r40.reto",     // { "1": true, ... }
    leidas: "r40.leidas"    // { "1": true, ... }
  };
  function leer(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { aviso("No se pudo guardar en este teléfono."); } }

  let perfil = leer(K.perfil, {});
  let ayuno = leer(K.ayuno, { activo: null, historial: [] });
  let dias = leer(K.dias, {});
  let pesos = leer(K.peso, []);
  let reto = leer(K.reto, {});
  let leidas = leer(K.leidas, {});
  if (!ayuno || typeof ayuno !== "object") ayuno = { activo: null, historial: [] };
  if (!Array.isArray(ayuno.historial)) ayuno.historial = [];
  if (!Array.isArray(pesos)) pesos = [];

  /* ═══════════ fechas ═══════════ */
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const hoy = () => iso(new Date());
  const aFecha = s => { const p = s.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2], 12); };
  const diasEntre = (a, b) => Math.round((aFecha(b) - aFecha(a)) / 86400000);
  const sumarDias = (s, n) => { const d = aFecha(s); d.setDate(d.getDate() + n); return iso(d); };
  const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const fCorta = s => { const d = aFecha(s); return d.getDate() + " " + MESES[d.getMonth()]; };
  const hora = ts => { const d = new Date(ts); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
  function duracion(ms, conSeg) {
    ms = Math.max(0, ms);
    const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000);
    return conSeg ? pad(h) + ":" + pad(m) + ":" + pad(s) : (h + " h " + pad(m) + " min");
  }
  const aMin = hhmm => { const p = hhmm.split(":").map(Number); return p[0] * 60 + p[1]; };
  const deMin = m => { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };

  /* ═══════════ plan: día y semana ═══════════ */
  function diaPlan() { return perfil.inicio ? diasEntre(perfil.inicio, hoy()) + 1 : 1; }
  function semanaActual() { return clamp(Math.ceil(Math.max(diaPlan(), 1) / 7), 1, TOTAL_SEMANAS); }
  const sem = n => D.semanas[clamp(n, 1, TOTAL_SEMANAS) - 1];
  function rutinaHoy() {
    const d = diaPlan();
    if (d < 1) return null;
    return D.semanaTipo[(d - 1) % 7];
  }
  const primeraComida = () => (perfil.primeraComida && /^\d{2}:\d{2}$/.test(perfil.primeraComida)) ? perfil.primeraComida : COMIDA_DEF;
  function ventana(horas) {
    const ini = aMin(primeraComida());
    return { comeDesde: deMin(ini), comeHasta: deMin(ini + (24 - horas) * 60) };
  }

  /* ═══════════ registro del día ═══════════ */
  function dia(f) { f = f || hoy(); if (!dias[f]) dias[f] = { agua: 0, ayuno: false, rutina: false, caminata: false, leccion: false }; return dias[f]; }
  function guardarDias() {
    /* conserva solo los últimos 400 días para no llenar el teléfono */
    const claves = Object.keys(dias).sort();
    if (claves.length > 400) claves.slice(0, claves.length - 400).forEach(k => delete dias[k]);
    guardar(K.dias, dias);
  }
  function puntos(r) { return r ? (r.ayuno ? 1 : 0) + Math.min((r.agua || 0) / META_VASOS, 1) + (r.rutina ? 1 : 0) + (r.caminata ? 1 : 0) + (r.leccion ? 1 : 0) : 0; }
  function cumplido(f) {
    const r = dias[f]; if (!r) return false;
    const n = (r.ayuno ? 1 : 0) + ((r.agua || 0) >= META_VASOS ? 1 : 0) + (r.rutina ? 1 : 0) + (r.caminata ? 1 : 0) + (r.leccion ? 1 : 0);
    return n >= 3;
  }
  function racha() {
    let f = hoy(), n = 0;
    if (!cumplido(f)) f = sumarDias(f, -1);
    for (let i = 0; i < 500 && cumplido(f); i++) { n++; f = sumarDias(f, -1); }
    return n;
  }

  /* ═══════════ ayuno ═══════════ */
  function semanaDeFecha(ts) {
    if (!perfil.inicio) return 1;
    const d = diasEntre(perfil.inicio, iso(new Date(ts))) + 1;
    return clamp(Math.ceil(Math.max(d, 1) / 7), 1, TOTAL_SEMANAS);
  }
  function usados16() {
    /* cuántos ayunos de 16 h se hicieron en la semana actual del plan */
    const s = semanaActual();
    return ayuno.historial.filter(a => a.meta >= 16 && semanaDeFecha(a.inicio) === s).length;
  }
  function guardarAyuno() {
    if (ayuno.historial.length > 120) ayuno.historial = ayuno.historial.slice(-120);
    guardar(K.ayuno, ayuno);
  }
  function comenzarAyuno(quiere16) {
    const s = sem(semanaActual());
    const meta = (s.opcional16 && quiere16 && usados16() < 2) ? 16 : s.ayuno;
    ayuno.activo = { inicio: Date.now(), meta: meta };
    guardarAyuno();
    aviso("Ayuno de " + meta + " h en marcha. Puedes cerrar la app: sigue contando.");
    pintar();
  }
  function terminarAyuno() {
    const a = ayuno.activo; if (!a) return;
    const fin = Date.now(), horas = (fin - a.inicio) / 3600000;
    if (horas < a.meta && !confirm("Te faltan " + duracion(a.meta * 3600000 - (fin - a.inicio)) + " para tu meta de " + a.meta + " h.\n¿Terminar el ayuno ahora? Lo que hiciste también cuenta.")) return;
    ayuno.historial.push({ inicio: a.inicio, fin: fin, meta: a.meta });
    ayuno.activo = null;
    guardarAyuno();
    if (horas >= a.meta) { dia().ayuno = true; guardarDias(); aviso("¡Ayuno completo! " + duracion(fin - a.inicio) + ". Rompe con una comida con proteína."); }
    else aviso("Ayuno guardado: " + duracion(fin - a.inicio) + ". Mañana sigues.");
    pintar();
  }
  function ajustarInicio(hhmm) {
    if (!ayuno.activo || !/^\d{2}:\d{2}$/.test(hhmm)) return;
    const p = hhmm.split(":").map(Number), d = new Date();
    d.setHours(p[0], p[1], 0, 0);
    if (d.getTime() > Date.now()) d.setDate(d.getDate() - 1);   // la última vez que fue esa hora
    ayuno.activo.inicio = d.getTime();
    guardarAyuno();
    aviso("Hora de inicio cambiada a las " + hhmm + ".");
    pintar();
  }

  /* ═══════════ iconos ═══════════ */
  const ICO = {
    tic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12.5l4.5 4.5L19 7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    candado: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" stroke-linecap="round"/></svg>',
    abierto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
    flecha: "→",
    atras: "←"
  };
  const etiquetaPrem = '<span class="etiqueta-prem">' + ICO.candado + ' Premium</span>';

  /* ═══════════ piezas reutilizables ═══════════ */
  function video(clave) {
    const v = D.videos[clave];
    if (!v) return "";
    return '<button class="yt" type="button" data-acc="yt" data-yt="' + esc(v.yt) + '" data-tit="' + esc(v.titulo) + '" aria-label="Reproducir video: ' + esc(v.titulo) + '">' +
      '<img loading="lazy" decoding="async" alt="" src="https://i.ytimg.com/vi/' + esc(v.yt) + '/mqdefault.jpg" onerror="this.remove()">' +
      '<span class="yt-play">' + ICO.play + '</span></button>';
  }
  function paso(n, clave, medida, extra) {
    const v = D.videos[clave] || { titulo: clave };
    return '<div class="paso"><span class="paso-num">' + n + '</span><div class="paso-cuerpo">' +
      '<h3>' + esc(v.titulo) + '</h3>' + (medida ? '<span class="medida">' + esc(medida) + '</span>' : '') +
      (v.nota ? '<p class="chica suave">' + esc(v.nota) + '</p>' : '') + (extra || '') + video(clave) + '</div></div>';
  }
  function bloqueoPremium(titulo, desc) {
    return '<div class="tarjeta bloqueo"><div class="candado">' + ICO.candado + '</div>' +
      '<h3>' + esc(titulo) + '</h3><p class="suave chica">' + esc(desc) + '</p>' +
      '<button class="btn btn-oro btn-full" type="button" data-acc="premium">Quiero el Premium</button></div>';
  }
  function checkBtn(campo, si, etiqueta) {
    return '<button class="check' + (si ? ' si' : '') + '" type="button" data-acc="check" data-campo="' + campo + '" aria-pressed="' + (si ? "true" : "false") + '" aria-label="' + esc(etiqueta) + '">' + ICO.tic + '</button>';
  }
  function minutosRutina(clave, s) {
    if (clave === "E") return "5–8";
    return s.minutos;
  }

  /* ═══════════ VISTA: Mi día ═══════════ */
  function vistaHoy() {
    const d = diaPlan(), sN = semanaActual(), s = sem(sN), r = dia();
    const nombre = perfil.nombre ? ", " + esc(perfil.nombre) : "";
    const h = new Date().getHours();
    const saludo = h < 12 ? "Buenos días" : (h < 19 ? "Buenas tardes" : "Buenas noches");
    let cab;
    if (d < 1) cab = '<span class="kicker">Ya casi</span><h1>' + saludo + nombre + '</h1><p class="suave">Tu plan empieza el ' + fCorta(perfil.inicio) + '. Mientras, mira el plan y la primera lección.</p>';
    else if (d > TOTAL_DIAS) cab = '<span class="kicker">Plan completado</span><h1>' + saludo + nombre + '</h1><p class="suave">Terminaste las 12 semanas. Sigue con tus hábitos: la app sigue contigo.</p>';
    else cab = '<span class="kicker">Día ' + d + ' de ' + TOTAL_DIAS + '</span><h1>' + saludo + nombre + '</h1><p class="suave">Semana ' + sN + ': ' + esc(s.titulo) + '</p>';
    const rc = racha();
    const pct = Math.round(puntos(r) / 5 * 100);
    const rh = rutinaHoy();
    const rutinaTxt = !rh ? "Aún no empieza" : (rh === "D" ? "Descanso activo: estira 5 minutos" : D.rutinas[rh].nombre + " · " + minutosRutina(rh, s) + " min");
    const lec = D.lecciones[s.leccion - 1];

    return '' +
      '<section class="tarjeta saludo">' + cab +
        '<div class="saludo-meta"><span class="pildora">🔥 Racha: ' + rc + (rc === 1 ? ' día' : ' días') + '</span>' +
        '<span class="pildora">Ayuno ' + s.ayuno + ' h' + (s.opcional16 ? ' · 16 h opcional' : '') + '</span></div>' +
      '</section>' +

      '<section class="tarjeta oscura" id="tarjetaAyuno">' + htmlAyuno() + '</section>' +

      '<section class="tarjeta">' +
        '<div class="seccion-tit" style="margin-top:0"><h2>Tu lista de hoy</h2><small>' + pct + '%</small></div>' +
        '<div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Progreso del día"><i style="width:' + pct + '%"></i></div>' +
        '<div class="barra-meta"><span>Progreso del día</span><span>' + (pct >= 100 ? "¡Día completo! 🌟" : (pct >= 60 ? "Vas muy bien" : "Paso a paso")) + '</span></div>' +
        '<ul class="lista-dia">' +
          '<li>' + checkBtn("ayuno", r.ayuno, "Ayuno completado") + '<div class="item-txt"><b>Ayuno de ' + s.ayuno + ' h</b><small>Se marca solo al completar el temporizador</small></div></li>' +
          '<li>' + checkBtn("agua", (r.agua || 0) >= META_VASOS, "Agua completa") + '<div class="item-txt"><b>Agua: ' + (r.agua || 0) + ' de ' + META_VASOS + ' vasos</b><small>Toca los vasos más abajo</small></div></li>' +
          '<li>' + checkBtn("rutina", r.rutina, "Rutina hecha") + '<div class="item-txt"><b>Movimiento</b><small>' + esc(rutinaTxt) + '</small></div>' +
            (rh ? '<a class="btn btn-s btn-chico item-ir" href="#mov/' + (rh === "D" ? "E" : rh) + '">Ver</a>' : '') + '</li>' +
          '<li>' + checkBtn("caminata", r.caminata, "Caminata hecha") + '<div class="item-txt"><b>Caminata de 15 min</b><small>A paso cómodo, si puedes con luz de la mañana</small></div></li>' +
          '<li>' + checkBtn("leccion", r.leccion, "Lección leída") + '<div class="item-txt"><b>Lección</b><small>' + esc(lec ? lec.titulo : "") + '</small></div>' +
            '<a class="btn btn-s btn-chico item-ir" href="#aprende/' + s.leccion + '">Leer</a></li>' +
        '</ul>' +
      '</section>' +

      '<section class="tarjeta" id="tarjetaAgua">' + htmlAgua() + '</section>';
  }

  function htmlAyuno() {
    const s = sem(semanaActual()), a = ayuno.activo;
    const r = 92, C = 2 * Math.PI * r;
    const grad = '<defs><linearGradient id="gradAyuno" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cf9f55"/><stop offset="1" stop-color="#e2725b"/></linearGradient></defs>';
    if (a) {
      const trans = Date.now() - a.inicio, metaMs = a.meta * 3600000, pct = clamp(trans / metaMs, 0, 1);
      const listo = trans >= metaMs;
      return '<div class="ayuno"><span class="kicker">Ayuno en curso · meta ' + a.meta + ' h</span>' +
        '<div class="anillo"><svg viewBox="0 0 210 210">' + grad + '<circle class="base" cx="105" cy="105" r="' + r + '"/>' +
          '<circle class="val" id="ayAnillo" cx="105" cy="105" r="' + r + '" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + (C * (1 - pct)).toFixed(1) + '"/></svg>' +
          '<div class="anillo-centro"><small>Llevas</small><b id="ayTiempo">' + duracion(trans, true) + '</b><span id="ayPct">' + Math.floor(pct * 100) + '%</span></div></div>' +
        '<div id="ayMsg">' + (listo ? '<p class="felicita">¡Lo lograste! Rompe el ayuno cuando quieras.</p>' : '') + '</div>' +
        '<div class="ayuno-info"><div><small>Empezaste</small><b>' + hora(a.inicio) + '</b></div>' +
          '<div><small>' + (listo ? "Meta cumplida" : "Puedes comer") + '</small><b id="ayFin">' + (listo ? "✓" : hora(a.inicio + metaMs)) + '</b></div></div>' +
        '<p class="chica suave" id="ayFalta">' + (listo ? "Llevas " + duracion(trans - metaMs) + " extra." : "Faltan " + duracion(metaMs - trans)) + '</p>' +
        '<button class="btn btn-p" type="button" data-acc="terminar">Terminar ayuno</button>' +
        '<div class="ventana-edit"><label for="inpInicio">¿Empezaste a otra hora?</label><input type="time" id="inpInicio" value="' + hora(a.inicio) + '"><button class="btn btn-borde btn-chico" type="button" data-acc="ajustar">Cambiar</button></div>' +
        '</div>';
    }
    const u16 = usados16();
    const v = ventana(s.ayuno);
    const op16 = s.opcional16 ? '<label class="opcion16"><input type="checkbox" id="chk16"' + (u16 >= 2 ? " disabled" : "") + '> Hoy quiero 16 h (opcional · ' + Math.min(u16, 2) + ' de 2 esta semana)</label>' : '';
    const ult = ayuno.historial[ayuno.historial.length - 1];
    return '<div class="ayuno"><span class="kicker">Temporizador de ayuno</span>' +
      '<div class="anillo"><svg viewBox="0 0 210 210">' + grad + '<circle class="base" cx="105" cy="105" r="' + r + '"/></svg>' +
        '<div class="anillo-centro"><small>Tu meta</small><b>' + s.ayuno + ' h</b><span>Semana ' + semanaActual() + '</span></div></div>' +
      '<div class="ayuno-info"><div><small>Comes de</small><b>' + v.comeDesde + ' a ' + v.comeHasta + '</b></div>' +
        '<div><small>Ayunas de</small><b>' + v.comeHasta + ' a ' + v.comeDesde + '</b></div></div>' +
      '<div class="ventana-edit"><label for="inpVentana">Tu primera comida:</label><input type="time" id="inpVentana" value="' + primeraComida() + '"><button class="btn btn-borde btn-chico" type="button" data-acc="ventana">Guardar</button></div>' +
      op16 +
      '<button class="btn btn-p" type="button" data-acc="comenzar">Comenzar ayuno</button>' +
      (ult ? '<p class="chica suave" style="margin-top:10px">Último ayuno: ' + duracion(ult.fin - ult.inicio) + ((ult.fin - ult.inicio) >= ult.meta * 3600000 ? " ✓" : "") + '</p>' : '<p class="chica suave" style="margin-top:10px">Toca «Comenzar» al terminar tu última comida del día.</p>') +
      '</div>';
  }

  function htmlAgua() {
    const n = dia().agua || 0;
    let vasos = "";
    for (let i = 0; i < META_VASOS; i++) vasos += '<button class="vaso' + (i < n ? " lleno" : "") + '" type="button" data-acc="vaso" data-i="' + i + '" aria-label="Vaso ' + (i + 1) + (i < n ? ", tomado" : "") + '"></button>';
    return '<div class="seccion-tit" style="margin-top:0"><h2>Agua</h2><small>Se reinicia cada día</small></div>' +
      '<div class="vasos" style="grid-template-columns:repeat(' + Math.min(META_VASOS, 10) + ',1fr)">' + vasos + '</div>' +
      '<div class="agua-ctrl"><button class="redondo" type="button" data-acc="agua" data-d="-1" aria-label="Quitar un vaso">−</button>' +
      '<div class="centro"><b id="aguaN">' + n + '</b> <span class="suave">de ' + META_VASOS + ' vasos</span></div>' +
      '<button class="redondo" type="button" data-acc="agua" data-d="1" aria-label="Sumar un vaso">+</button></div>' +
      (n >= META_VASOS ? '<p class="felicita centro" style="margin-top:10px">¡Meta de agua cumplida!</p>' : '');
  }

  /* refresco del temporizador sin repintar toda la vista */
  function tic() {
    if (ayuno.activo && document.getElementById("ayTiempo")) {
      const a = ayuno.activo, trans = Date.now() - a.inicio, metaMs = a.meta * 3600000, pct = clamp(trans / metaMs, 0, 1);
      const C = 2 * Math.PI * 92;
      $("#ayTiempo").textContent = duracion(trans, true);
      $("#ayPct").textContent = Math.floor(pct * 100) + "%";
      $("#ayAnillo").style.strokeDashoffset = (C * (1 - pct)).toFixed(1);
      const listo = trans >= metaMs;
      $("#ayFalta").textContent = listo ? "Llevas " + duracion(trans - metaMs) + " extra." : "Faltan " + duracion(metaMs - trans);
      if (listo && !$("#ayMsg").innerHTML) {
        $("#ayMsg").innerHTML = '<p class="felicita">¡Lo lograste! Rompe el ayuno cuando quieras.</p>';
        $("#ayFin").textContent = "✓";
      }
    }
    if (hoy() !== diaPintado) pintar();   // pasó la medianoche con la app abierta
  }

  /* ═══════════ VISTA: Plan ═══════════ */
  function vistaPlan() {
    const actual = semanaActual(), d = diaPlan();
    let html = '<span class="kicker">12 semanas</span><h1>Tu plan</h1><p class="suave">Una semana a la vez. Las próximas se ven con candado, pero puedes abrirlas para mirar.</p>';
    D.semanas.forEach(s => {
      const desdeDia = (s.n - 1) * 7 + 1;
      const esActual = d >= 1 && d <= TOTAL_DIAS && s.n === actual;
      const hecha = d > s.n * 7;
      const bloq = !hecha && !esActual;
      const v = ventana(s.ayuno);
      const lec = D.lecciones[s.leccion - 1];
      let diasHTML = "";
      D.semanaTipo.forEach((t, i) => {
        const nDia = desdeDia + i;
        diasHTML += '<span class="' + (nDia === d ? "hoy" : "") + '"><b>' + (t === "D" ? "–" : t) + '</b>Día ' + nDia + '</span>';
      });
      const rut = ["A", "B", "C"].map(k => '<a class="btn btn-s btn-chico" href="#mov/' + k + '">' + esc(D.rutinas[k].nombre) + '</a>').join("");
      html += '<details class="semana' + (esActual ? " actual" : "") + (hecha ? " hecha" : "") + (bloq ? " bloq" : "") + '"' + (esActual ? " open" : "") + '>' +
        '<summary><span class="semana-num"><small>Sem</small>' + s.n + '</span>' +
        '<span class="semana-tit"><b>' + esc(s.titulo) + '</b><small>' + (esActual ? "Semana actual · " : (hecha ? "Completada · " : "Desde el día " + desdeDia + " · ")) + 'Ayuno ' + s.ayuno + ' h</small></span>' +
        '<span class="semana-estado" aria-hidden="true">' + (bloq ? ICO.candado : (hecha ? "✓" : ICO.abierto)) + '</span></summary>' +
        '<div class="semana-cuerpo">' +
          (bloq ? '<p class="nota-bloq">Esta semana empieza el día ' + desdeDia + (perfil.inicio ? " (" + fCorta(sumarDias(perfil.inicio, desdeDia - 1)) + ")" : "") + '. Puedes mirarla, pero enfócate en la tuya.</p>' : '') +
          '<h3>Objetivo</h3><p>' + esc(s.objetivo) + '</p>' +
          '<h3>Ayuno</h3><p>' + s.ayuno + ' horas. Ventana de comida sugerida: <b>' + v.comeDesde + ' a ' + v.comeHasta + '</b>' +
            (s.opcional16 ? '. Opcional: 16 h hasta 2 días no seguidos, solo si te sientes bien.' : '.') + '</p>' +
          '<h3>Movimiento</h3><p>3 rutinas de ' + s.minutos + ' min · ' + s.rondas + (s.rondas === 1 ? ' ronda' : ' rondas') + ' por rutina. Caminata de 15 min todos los días.</p>' +
          '<div class="chips">' + rut + '</div>' +
          '<div class="dias-semana" aria-label="Qué toca cada día">' + diasHTML + '</div>' +
          '<p class="chica suave" style="margin-top:6px">A, B, C = rutinas · E = estiramiento suave · – = descanso activo</p>' +
          '<h3>Lección</h3><p><a href="#aprende/' + s.leccion + '">' + esc(lec ? lec.titulo : "") + '</a></p>' +
        '</div></details>';
    });
    return html;
  }

  /* ═══════════ VISTA: Movimiento ═══════════ */
  function vistaMov(sub) {
    if (sub && D.rutinas[sub]) return vistaRutina(sub);
    const s = sem(semanaActual()), rh = rutinaHoy();
    let html = '<span class="kicker">En casa · sin equipos</span><h1>Movimiento</h1><p class="suave">Rutinas suaves de ' + s.minutos + ' min. Esta semana: ' + s.rondas + (s.rondas === 1 ? ' ronda' : ' rondas') + ' por rutina.</p>';
    if (rh) {
      const clave = rh === "D" ? "E" : rh, R = D.rutinas[clave];
      html += '<a class="tarjeta rutina-card hoy-toca" href="#mov/' + clave + '"><span class="rutina-ico" aria-hidden="true">' + R.icono + '</span>' +
        '<span class="item-txt"><span class="kicker">Hoy toca</span><b>' + (rh === "D" ? "Descanso activo" : esc(R.nombre)) + '</b><small>' + (rh === "D" ? "Caminata y estiramiento suave" : esc(R.enfoque) + " · " + minutosRutina(clave, s) + " min") + '</small></span>' +
        '<span aria-hidden="true">' + ICO.flecha + '</span></a>';
    }
    html += '<div class="seccion-tit"><h2>Tus rutinas</h2></div>';
    ["A", "B", "C", "E"].forEach(k => {
      const R = D.rutinas[k];
      html += '<a class="tarjeta rutina-card" href="#mov/' + k + '"><span class="rutina-ico" aria-hidden="true">' + R.icono + '</span>' +
        '<span class="item-txt"><b>' + esc(R.nombre) + '</b><small>' + esc(R.enfoque) + ' · ' + R.ejercicios.length + (R.ejercicios.length === 1 ? ' ejercicio' : ' ejercicios') + ' · ' + minutosRutina(k, s) + ' min</small></span>' +
        '<span aria-hidden="true">' + ICO.flecha + '</span></a>';
    });
    html += '<div class="seccion-tit"><h2>Reto 21 días</h2>' + (ES_PREMIUM ? '' : etiquetaPrem) + '</div>' +
      '<a class="tarjeta rutina-card" href="#reto"><span class="rutina-ico" aria-hidden="true">✨</span>' +
      '<span class="item-txt"><b>' + esc(D.reto.titulo) + '</b><small>10–15 min al día, en paralelo al plan</small></span><span aria-hidden="true">' + ICO.flecha + '</span></a>';
    return html;
  }

  function vistaRutina(k) {
    const R = D.rutinas[k], s = sem(semanaActual()), r = dia();
    const rondas = k === "E" ? 1 : s.rondas;
    let n = 1, html = '<a class="volver" href="#mov">' + ICO.atras + ' Movimiento</a>' +
      '<span class="kicker">' + esc(R.enfoque) + '</span><h1>' + esc(R.nombre) + '</h1>' +
      '<p class="suave">Unos ' + minutosRutina(k, s) + ' minutos. Ve a tu ritmo: si algo duele (no es lo mismo que cansancio), para y haz una versión más fácil.</p>';
    html += '<section class="tarjeta">';
    if (R.calentar) html += paso(n++, R.calentar, "Antes de empezar");
    if (k !== "E") html += '<div class="circuito-cab"><b>Circuito · ' + rondas + (rondas === 1 ? ' ronda' : ' rondas') + '</b><br>' + esc(D.descanso) + '</div><div class="circuito">';
    R.ejercicios.forEach(e => { html += paso(n++, e.v, e.medida); });
    if (k !== "E") html += '</div>';
    if (R.estirar) html += paso(n++, R.estirar, "Al terminar");
    html += '</section>' +
      '<button class="btn ' + (r.rutina ? "btn-s" : "btn-p") + ' btn-full" type="button" data-acc="rutinaHecha">' + (r.rutina ? "✓ Movimiento de hoy hecho" : "Marcar movimiento de hoy como hecho") + '</button>';
    return html;
  }

  /* Reto 21 días */
  function faseDe(diaR) { return D.reto.fases.find(f => diaR >= f.dias[0] && diaR <= f.dias[1]); }
  let retoSel = null;
  function vistaReto() {
    const R = D.reto;
    let html = '<a class="volver" href="#mov">' + ICO.atras + ' Movimiento</a><span class="kicker">Premium</span><h1>' + esc(R.titulo) + '</h1>';
    if (!ES_PREMIUM) {
      return html + '<p class="suave">' + esc(R.intro) + '</p>' +
        bloqueoPremium("Disponible en el Premium", "21 días guiados con videos, en tres fases suaves para fortalecer abdomen y glúteos sin saltos ni impacto.");
    }
    const hechos = Object.keys(reto).filter(k => reto[k]).length;
    if (!retoSel) { retoSel = 1; for (let i = 1; i <= 21; i++) { if (!reto[i]) { retoSel = i; break; } } }
    let grilla = "";
    for (let i = 1; i <= 21; i++) {
      const desc = R.descansoActivo.dias.indexOf(i) !== -1;
      grilla += '<button class="reto-dia' + (reto[i] ? " hecho" : "") + (desc ? " desc" : "") + (i === retoSel ? " sel" : "") + '" type="button" data-acc="retoSel" data-d="' + i + '" aria-label="Día ' + i + (reto[i] ? ", hecho" : "") + '">' + i + '</button>';
    }
    html += '<p class="suave">' + esc(R.intro) + '</p>' +
      '<section class="tarjeta"><div class="seccion-tit" style="margin-top:0"><h2>Tus 21 días</h2><small>' + hechos + ' de 21</small></div>' +
      '<div class="barra"><i style="width:' + Math.round(hechos / 21 * 100) + '%"></i></div><div class="reto-dias">' + grilla + '</div></section>';
    const d = retoSel, desc = R.descansoActivo.dias.indexOf(d) !== -1, f = faseDe(d);
    html += '<section class="tarjeta"><span class="kicker">Día ' + d + (f ? " · " + esc(f.nombre) : "") + '</span>';
    if (desc || !f) {
      html += '<h2>Descanso activo</h2><p>' + esc(R.descansoActivo.texto) + '</p>' + paso(1, "estiramiento", "5–8 minutos");
    } else {
      let n = 1;
      html += '<h2>' + f.rondas + ' rondas</h2><p class="chica suave">' + esc(D.descanso) + '</p>' + paso(n++, "calentamiento", "Antes de empezar") +
        '<div class="circuito">' + f.ejercicios.map(e => paso(n++, e.v, e.medida)).join("") + '</div>' + paso(n++, "estiramiento", "Al terminar");
    }
    html += '<button class="btn ' + (reto[d] ? "btn-s" : "btn-p") + ' btn-full" style="margin-top:16px" type="button" data-acc="retoHecho" data-d="' + d + '">' + (reto[d] ? "✓ Día " + d + " hecho (tocar para desmarcar)" : "Marcar día " + d + " como hecho") + '</button></section>';
    return html;
  }

  /* ═══════════ VISTA: Aprende (lecciones) ═══════════ */
  function segmentoAprende(activo) {
    return '<div class="segmento"><a href="#aprende" class="' + (activo === "lec" ? "activo" : "") + '">Lecciones</a><a href="#comidas" class="' + (activo === "com" ? "activo" : "") + '">Comidas</a></div>';
  }
  function vistaAprende(sub) {
    const n = parseInt(sub, 10);
    if (n >= 1 && n <= D.lecciones.length) return vistaLeccion(n);
    const sN = semanaActual(), lecAct = sem(sN).leccion, L = D.lecciones[lecAct - 1];
    let html = segmentoAprende("lec") + '<span class="kicker">2 minutos al día</span><h1>Aprende</h1>' +
      '<a class="tarjeta oscura rutina-card" href="#aprende/' + lecAct + '" style="text-decoration:none"><span class="item-txt"><span class="kicker">Lección de la semana ' + sN + '</span><b style="color:#fff">' + esc(L.titulo) + '</b><small class="suave">' + L.minutos + ' min de lectura</small></span><span aria-hidden="true">' + ICO.flecha + '</span></a>' +
      '<section class="tarjeta">';
    D.lecciones.forEach(l => {
      const semL = D.semanas.find(s => s.leccion === l.n);
      const futura = semL && semL.n > sN;
      html += '<a class="leccion-item' + (leidas[l.n] ? " leida" : "") + (futura ? " futura" : "") + '" href="#aprende/' + l.n + '">' +
        '<span class="leccion-n">' + (leidas[l.n] ? "✓" : l.n) + '</span><span class="item-txt"><b>' + esc(l.titulo) + '</b><small>Semana ' + (semL ? semL.n : l.n) + ' · ' + l.minutos + ' min</small></span></a>';
    });
    return html + '</section>';
  }
  function textoLeccion(parrafos) {
    let html = "", lista = [];
    const cerrar = () => { if (lista.length) { html += "<ul>" + lista.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul>"; lista = []; } };
    parrafos.forEach(p => { if (p.indexOf("• ") === 0) lista.push(p.slice(2)); else { cerrar(); html += "<p>" + esc(p) + "</p>"; } });
    cerrar();
    return html;
  }
  function vistaLeccion(n) {
    const L = D.lecciones[n - 1];
    const semL = D.semanas.find(s => s.leccion === n);
    return '<a class="volver" href="#aprende">' + ICO.atras + ' Lecciones</a>' +
      '<span class="kicker">Lección ' + n + (semL ? " · Semana " + semL.n : "") + '</span><h1>' + esc(L.titulo) + '</h1>' +
      '<article class="tarjeta leccion-texto">' + textoLeccion(L.texto) + '</article>' +
      '<button class="btn ' + (leidas[n] ? "btn-s" : "btn-p") + ' btn-full" type="button" data-acc="leida" data-n="' + n + '">' + (leidas[n] ? "✓ Leída" : "Marcar como leída") + '</button>' +
      '<div class="fila-btn">' + (n > 1 ? '<a class="btn btn-borde" href="#aprende/' + (n - 1) + '">' + ICO.atras + ' Anterior</a>' : '') +
      (n < D.lecciones.length ? '<a class="btn btn-borde" href="#aprende/' + (n + 1) + '">Siguiente ' + ICO.flecha + '</a>' : '') + '</div>';
  }

  /* ═══════════ VISTA: Comidas ═══════════ */
  function vistaComidas() {
    const C = D.comidas;
    /* plato en SVG: mitad verduras, cuarto proteína, cuarto carbohidrato */
    const plato = '<svg viewBox="0 0 120 120" role="img" aria-label="Plato: mitad verduras, un cuarto proteína, un cuarto carbohidrato">' +
      '<circle cx="60" cy="60" r="58" fill="#fff" stroke="#ead9ca" stroke-width="2"/>' +
      '<path d="M60 60 L60 10 A50 50 0 0 0 60 110 Z" fill="#8fbf8a"/>' +
      '<path d="M60 60 L60 10 A50 50 0 0 1 110 60 Z" fill="#e2725b"/>' +
      '<path d="M60 60 L110 60 A50 50 0 0 1 60 110 Z" fill="#cf9f55"/>' +
      '<circle cx="60" cy="60" r="50" fill="none" stroke="#fff" stroke-width="2"/></svg>';
    const colores = ["#8fbf8a", "#e2725b", "#cf9f55"];
    let html = segmentoAprende("com") + '<span class="kicker">Sencillo y económico</span><h1>Comidas</h1>' +
      '<section class="tarjeta"><h2>Tu plato</h2><div class="plato">' + plato + '<ul class="plato-leyenda">' +
      C.plato.map((p, i) => '<li><i style="background:' + colores[i] + '"></i><b>' + esc(p.parte) + ': ' + esc(p.que) + '</b><br><span class="suave chica">' + esc(p.ej) + '</span></li>').join("") +
      '</ul></div><p class="chica suave" style="margin-top:10px">' + esc(C.platoNota) + '</p></section>';

    html += '<section class="tarjeta"><h2>10 ideas para romper el ayuno y comer bien</h2>' +
      C.ideas.map(x => '<div class="idea"><small>' + esc(x.tipo) + '</small><b>' + esc(x.titulo) + '</b><span class="chica">' + esc(x.desc) + '</span></div>').join("") + '</section>';

    html += '<section class="tarjeta compras"><h2>Lista de compras</h2><p class="chica suave">Alimentos fáciles de conseguir y rendidores.</p>' +
      C.compras.map(g => '<h3>' + esc(g.grupo) + '</h3><ul>' + g.items.map(i => '<li>' + esc(i) + '</li>').join("") + '</ul>').join("") + '</section>';

    html += '<div class="seccion-tit"><h2>Menús y recetas</h2>' + (ES_PREMIUM ? '' : etiquetaPrem) + '</div>';
    if (ES_PREMIUM) {
      html += '<section class="tarjeta">' + D.descargas.map(x =>
        '<a class="descarga" href="' + esc(x.archivo) + '" target="_blank" rel="noopener" download><span class="descarga-ico">PDF</span><span class="item-txt"><b>' + esc(x.titulo) + '</b><small>' + esc(x.desc) + '</small></span><span aria-hidden="true">⬇</span></a>').join("") +
        '<p class="chica suave" style="margin-top:10px">' + esc(D.descargasNota) + '</p></section>';
    } else {
      html += '<section class="tarjeta">' + D.descargas.map(x =>
        '<div class="descarga bloq"><span class="descarga-ico">' + ICO.candado + '</span><span class="item-txt"><b>' + esc(x.titulo) + '</b><small>' + esc(x.desc) + '</small></span></div>').join("") + '</section>' +
        bloqueoPremium("Menús en PDF y 250 recetas", "Tres menús listos (1300, 1400 y 1500 kcal) y un recetario de 250 recetas para variar sin pensar.");
    }
    return html;
  }

  /* ═══════════ VISTA: Progreso ═══════════ */
  let rango = 7;
  function vistaProgreso() {
    const ord = pesos.slice().sort((a, b) => a.f < b.f ? -1 : 1);
    const primero = ord[0], ultimo = ord[ord.length - 1];
    let dif = "";
    if (primero && ultimo && ord.length > 1) {
      const d = ultimo.kg - primero.kg;
      dif = (d > 0 ? "+" : (d < 0 ? "−" : "")) + num1(Math.abs(d)) + " kg";
    }
    const completos = ayuno.historial.filter(a => (a.fin - a.inicio) >= a.meta * 3600000).length;
    const horasTot = ayuno.historial.reduce((t, a) => t + (a.fin - a.inicio), 0) / 3600000;
    const diasOk = Object.keys(dias).filter(cumplido).length;

    let html = '<span class="kicker">Tu camino</span><h1>Progreso</h1>' +
      '<section class="tarjeta"><h2>Peso</h2>' +
      '<form class="form-peso" id="formPeso" novalidate>' +
        '<div class="campo"><label for="inpKg">Peso (kg)</label><input id="inpKg" type="text" inputmode="decimal" autocomplete="off" placeholder="Ej. 68,5"></div>' +
        '<div class="campo"><label for="inpFecha">Fecha</label><input id="inpFecha" type="date" value="' + hoy() + '" max="' + hoy() + '"></div>' +
        '<button class="btn btn-p" type="submit">Guardar</button></form>' +
      '<div class="segmento" style="margin:14px 0 0">' + [7, 15, 30].map(r => '<button type="button" data-acc="rango" data-r="' + r + '" class="' + (r === rango ? "activo" : "") + '">' + r + ' días</button>').join("") + '</div>' +
      grafico(ord, rango) +
      '<div class="stats"><div class="stat"><b>' + (primero ? num1(primero.kg) : "–") + '</b><small>Inicio (kg)</small></div>' +
        '<div class="stat"><b>' + (ultimo ? num1(ultimo.kg) : "–") + '</b><small>Actual (kg)</small></div>' +
        '<div class="stat"><b>' + (dif || "–") + '</b><small>Desde el inicio</small></div></div>' +
      '<p class="chica suave" style="margin-top:10px">Pésate como máximo una vez al día, a la misma hora. Lo que importa es la tendencia.</p>';
    if (ord.length) {
      html += '<details style="margin-top:6px"><summary class="chica" style="cursor:pointer;font-weight:700">Ver registros (' + ord.length + ')</summary><table class="tabla">' +
        ord.slice().reverse().slice(0, 60).map(p => '<tr><td>' + fCorta(p.f) + ' ' + p.f.slice(0, 4) + '</td><td class="der"><b>' + num1(p.kg) + ' kg</b></td><td class="der"><button class="quitar" type="button" data-acc="borrarPeso" data-f="' + p.f + '" aria-label="Borrar registro del ' + fCorta(p.f) + '">✕</button></td></tr>').join("") +
        '</table></details>';
    }
    html += '</section>';

    html += '<section class="tarjeta"><h2>Constancia</h2><div class="stats">' +
      '<div class="stat"><b>' + racha() + '</b><small>Racha (días)</small></div>' +
      '<div class="stat"><b>' + diasOk + '</b><small>Días cumplidos</small></div>' +
      '<div class="stat"><b>' + completos + '</b><small>Ayunos completos</small></div></div>' +
      '<p class="chica suave" style="margin-top:10px">Un día cuenta como cumplido cuando marcas al menos 3 de las 5 tareas. Horas de ayuno acumuladas: <b>' + Math.round(horasTot) + ' h</b>.</p></section>';

    const hist = ayuno.historial.slice().reverse().slice(0, 10);
    html += '<section class="tarjeta"><h2>Historial de ayunos</h2>' + (hist.length ?
      '<table class="tabla">' + hist.map(a => {
        const ms = a.fin - a.inicio, ok = ms >= a.meta * 3600000;
        return '<tr><td>' + fCorta(iso(new Date(a.inicio))) + ' · ' + hora(a.inicio) + '</td><td class="der">' + duracion(ms) + '</td><td class="der">' + (ok ? "✓ " + a.meta + " h" : '<span class="suave">meta ' + a.meta + ' h</span>') + '</td></tr>';
      }).join("") + '</table>' : '<p class="vacio">Aquí verás tus ayunos cuando completes el primero.</p>') + '</section>';

    html += '<section class="tarjeta"><h2>Ajustes</h2>' +
      '<form id="formAjustes" novalidate>' +
        '<div class="campo"><label for="ajNombre">Tu nombre (opcional)</label><input id="ajNombre" type="text" maxlength="30" autocomplete="off" value="' + esc(perfil.nombre || "") + '"></div>' +
        '<div class="campo" style="margin-top:10px"><label for="ajInicio">Fecha de inicio del plan</label><input id="ajInicio" type="date" value="' + esc(perfil.inicio || hoy()) + '"></div>' +
        '<div class="campo" style="margin-top:10px"><label for="ajComida">Hora de tu primera comida</label><input id="ajComida" type="time" value="' + primeraComida() + '"></div>' +
        '<button class="btn btn-p btn-full" style="margin-top:12px" type="submit">Guardar ajustes</button></form>' +
      '<div class="fila-btn"><button class="btn btn-borde btn-chico" type="button" data-acc="aviso">Aviso de salud</button>' +
      (tieneComunidad() ? '<button class="btn btn-borde btn-chico" type="button" data-acc="comunidad">Comunidad</button>' : '') +
      '<button class="btn btn-borde btn-chico" type="button" data-acc="borrarTodo">Borrar mis datos</button></div>' +
      '<p class="chica suave" style="margin-top:10px">Tus datos se guardan solo en este teléfono. Si borras los datos del navegador, se pierden.</p></section>';
    return html;
  }

  function grafico(ord, n) {
    const fin = hoy(), ini = sumarDias(fin, -(n - 1));
    const pts = ord.filter(p => p.f >= ini && p.f <= fin);
    if (pts.length < 2) return '<p class="vacio" style="margin-top:12px">' + (pts.length ? "Registra tu peso otro día para ver la línea." : "Aún no hay registros en estos " + n + " días.") + '</p>';
    const W = 320, H = 170, L = 34, R = 10, T = 14, B = 26;
    let min = Math.min.apply(null, pts.map(p => p.kg)), max = Math.max.apply(null, pts.map(p => p.kg));
    if (max - min < 1) { const m = (max + min) / 2; min = m - 0.5; max = m + 0.5; }
    const padY = (max - min) * 0.15; min -= padY; max += padY;
    const x = f => L + (diasEntre(ini, f) / (n - 1)) * (W - L - R);
    const y = kg => T + (1 - (kg - min) / (max - min)) * (H - T - B);
    const linea = pts.map(p => x(p.f).toFixed(1) + "," + y(p.kg).toFixed(1)).join(" ");
    const area = "M" + x(pts[0].f).toFixed(1) + "," + (H - B) + " L" + linea.replace(/ /g, " L") + " L" + x(pts[pts.length - 1].f).toFixed(1) + "," + (H - B) + " Z";
    let guias = "";
    [max, (max + min) / 2, min].forEach(v => {
      const yy = y(v).toFixed(1);
      guias += '<line class="guia" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (L - 4) + '" y="' + (+yy + 3) + '" text-anchor="end">' + num1(v) + '</text>';
    });
    return '<svg class="grafico" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfico de peso de los últimos ' + n + ' días">' +
      '<defs><linearGradient id="gradPeso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2725b" stop-opacity=".28"/><stop offset="1" stop-color="#e2725b" stop-opacity="0"/></linearGradient></defs>' +
      guias + '<path class="area" d="' + area + '"/><polyline class="linea" points="' + linea + '"/>' +
      pts.map(p => '<circle class="punto" cx="' + x(p.f).toFixed(1) + '" cy="' + y(p.kg).toFixed(1) + '" r="3.5"><title>' + fCorta(p.f) + ': ' + num1(p.kg) + ' kg</title></circle>').join("") +
      '<text x="' + L + '" y="' + (H - 8) + '">' + fCorta(ini) + '</text><text x="' + (W - R) + '" y="' + (H - 8) + '" text-anchor="end">' + fCorta(fin) + '</text></svg>';
  }

  /* ═══════════ router ═══════════ */
  const TAB_DE = { hoy: "hoy", plan: "plan", mov: "mov", reto: "mov", aprende: "aprende", comidas: "aprende", progreso: "progreso" };
  let diaPintado = "", rutaPrevia = "";
  function ruta() { const h = (location.hash || "#hoy").slice(1).split("/"); return { v: TAB_DE[h[0]] ? h[0] : "hoy", sub: h[1] || "" }; }
  function pintar() {
    const r = ruta();
    diaPintado = hoy();
    let html;
    switch (r.v) {
      case "plan": html = vistaPlan(); break;
      case "mov": html = vistaMov(r.sub); break;
      case "reto": html = vistaReto(); break;
      case "aprende": html = vistaAprende(r.sub); break;
      case "comidas": html = vistaComidas(); break;
      case "progreso": html = vistaProgreso(); break;
      default: html = vistaHoy();
    }
    app.innerHTML = html;
    document.querySelectorAll(".nav a").forEach(a => {
      const act = a.dataset.tab === TAB_DE[r.v];
      a.classList.toggle("activo", act);
      if (act) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const clave = r.v + "/" + r.sub;
    if (clave !== rutaPrevia) { window.scrollTo(0, 0); rutaPrevia = clave; }
  }
  window.addEventListener("hashchange", () => { if (ruta().v !== "reto") retoSel = null; pintar(); });

  /* ═══════════ acciones ═══════════ */
  let toastT = null;
  function aviso(txt) {
    const t = $("#toast"); if (!t) return;
    t.textContent = txt; t.classList.add("ver");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("ver"), 3200);
  }
  function abrirPremium(btn) {
    const num = String(typeof WHATSAPP_PREMIUM === "string" ? WHATSAPP_PREMIUM : "").replace(/\D/g, "");
    const msg = (typeof MENSAJE_PREMIUM === "string" && MENSAJE_PREMIUM) ? MENSAJE_PREMIUM : "Hola, quiero pasar al Premium de Renace 40+";
    if (num) { window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(msg), "_blank", "noopener"); return; }
    btn.textContent = "Escríbenos por el mismo WhatsApp donde compraste";
    btn.classList.remove("btn-oro"); btn.classList.add("btn-aviso");
  }

  document.addEventListener("click", e => {
    const el = e.target.closest("[data-acc]"); if (!el) return;
    const acc = el.dataset.acc, r = dia();
    switch (acc) {
      case "yt": {
        const id = el.dataset.yt, w = document.createElement("div");
        w.className = "yt-frame";
        w.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?rel=0&modestbranding=1&playsinline=1&autoplay=1" title="' + esc(el.dataset.tit || "Video") + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>';
        el.replaceWith(w);
        break;
      }
      case "comenzar": { const c = $("#chk16"); comenzarAyuno(!!(c && c.checked)); break; }
      case "terminar": terminarAyuno(); break;
      case "ajustar": { const i = $("#inpInicio"); if (i) ajustarInicio(i.value); break; }
      case "ventana": {
        const i = $("#inpVentana");
        if (i && /^\d{2}:\d{2}$/.test(i.value)) { perfil.primeraComida = i.value; guardar(K.perfil, perfil); aviso("Ventana guardada."); pintar(); }
        break;
      }
      case "check": {
        const c = el.dataset.campo;
        if (c === "agua") { r.agua = (r.agua || 0) >= META_VASOS ? 0 : META_VASOS; }
        else r[c] = !r[c];
        guardarDias(); pintar(); break;
      }
      case "vaso": { const i = +el.dataset.i; r.agua = (r.agua === i + 1) ? i : i + 1; guardarDias(); pintar(); break; }
      case "agua": { r.agua = clamp((r.agua || 0) + (+el.dataset.d), 0, META_VASOS); guardarDias(); pintar(); break; }
      case "rutinaHecha": { r.rutina = !r.rutina; guardarDias(); if (r.rutina) aviso("¡Bien hecho! Movimiento de hoy marcado."); pintar(); break; }
      case "leida": {
        const n = +el.dataset.n;
        leidas[n] = !leidas[n]; guardar(K.leidas, leidas);
        if (leidas[n]) { r.leccion = true; guardarDias(); aviso("Lección marcada como leída."); }
        pintar(); break;
      }
      case "retoSel": retoSel = +el.dataset.d; pintar(); break;
      case "retoHecho": { const d = el.dataset.d; reto[d] = !reto[d]; if (!reto[d]) delete reto[d]; guardar(K.reto, reto); if (reto[d]) aviso("Día " + d + " del reto hecho. ¡Sigue así!"); pintar(); break; }
      case "rango": rango = +el.dataset.r; pintar(); break;
      case "borrarPeso": {
        if (confirm("¿Borrar este registro de peso?")) { pesos = pesos.filter(p => p.f !== el.dataset.f); guardar(K.peso, pesos); pintar(); }
        break;
      }
      case "borrarTodo": {
        if (confirm("Se borrarán tu fecha de inicio, ayunos, agua, peso y avances de este teléfono. No se puede deshacer. ¿Continuar?")) {
          Object.keys(K).forEach(k => { try { localStorage.removeItem(K[k]); } catch (x) {} });
          location.hash = "#hoy"; location.reload();
        }
        break;
      }
      case "premium": abrirPremium(el); break;
      case "aviso": modalAviso(false); break;
      case "comunidad": modalComunidad(null); break;
      case "cerrarModal": cerrarModal(); break;
    }
  });

  document.addEventListener("submit", e => {
    if (e.target.id === "formPeso") {
      e.preventDefault();
      const kg = parseFloat(String($("#inpKg").value).replace(",", "."));
      const f = $("#inpFecha").value || hoy();
      if (!(kg >= 30 && kg <= 250)) { aviso("Escribe tu peso en kilos, por ejemplo 68,5."); return; }
      if (f > hoy()) { aviso("La fecha no puede ser futura."); return; }
      pesos = pesos.filter(p => p.f !== f);
      pesos.push({ f: f, kg: Math.round(kg * 10) / 10 });
      guardar(K.peso, pesos);
      aviso("Peso guardado: " + num1(kg) + " kg.");
      pintar();
    }
    if (e.target.id === "formAjustes") {
      e.preventDefault();
      const ini = $("#ajInicio").value, com = $("#ajComida").value;
      perfil.nombre = $("#ajNombre").value.trim().slice(0, 30);
      if (/^\d{4}-\d{2}-\d{2}$/.test(ini)) perfil.inicio = ini;
      if (/^\d{2}:\d{2}$/.test(com)) perfil.primeraComida = com;
      guardar(K.perfil, perfil);
      aviso("Ajustes guardados.");
      pintar();
    }
  });

  /* ═══════════ modales: aviso de salud, bienvenida, comunidad ═══════════ */
  const modal = $("#modal"), caja = $("#modalCaja");
  let alCerrar = null;
  function abrirModal(html, cb) {
    caja.innerHTML = html; alCerrar = cb || null;
    modal.hidden = false; document.body.style.overflow = "hidden";
    const f = caja.querySelector("input,button,a"); if (f) try { f.focus({ preventScroll: true }); } catch (e) {}
  }
  function cerrarModal() {
    modal.hidden = true; document.body.style.overflow = "";
    const cb = alCerrar; alCerrar = null; if (cb) cb();
  }
  const TEXTO_AVISO =
    '<p>Renace 40+ es <b>información general</b> sobre hábitos de alimentación, ayuno y movimiento. <b>No reemplaza la consulta con tu médico</b> ni es un tratamiento.</p>' +
    '<p><b>No hagas ayuno</b> si:</p><ul>' +
    '<li>Estás embarazada o dando lactancia.</li>' +
    '<li>Tienes diabetes y usas medicación (insulina u otros), o tienes episodios de azúcar baja.</li>' +
    '<li>Tienes o tuviste un trastorno de la conducta alimentaria (anorexia, bulimia, atracones).</li>' +
    '<li>Tu médico te lo prohibió o tienes una enfermedad que requiere comer a horas fijas.</li></ul>' +
    '<p>Si tomas medicamentos, tienes presión alta o baja, problemas del corazón o de los riñones, <b>consulta antes</b> de empezar.</p>' +
    '<p><b>Detente</b> y come algo si sientes mareo fuerte, debilidad, palpitaciones, visión borrosa o dolor en el pecho. Si no mejora, busca atención médica.</p>';
  function modalAviso(primeraVez) {
    if (!primeraVez) { abrirModal('<h2 id="modalTit">Aviso de salud</h2>' + TEXTO_AVISO + '<button class="btn btn-p btn-full" type="button" data-acc="cerrarModal">Entendido</button>'); return; }
    abrirModal('<span class="kicker">Antes de empezar</span><h2 id="modalTit">Tu salud primero</h2>' + TEXTO_AVISO +
      '<label class="casilla"><input type="checkbox" id="chkAviso"> <span>Leí el aviso y lo tendré en cuenta.</span></label>' +
      '<button class="btn btn-p btn-full" type="button" id="btnAviso" disabled>Continuar</button>');
    const chk = $("#chkAviso"), b = $("#btnAviso");
    chk.addEventListener("change", () => { b.disabled = !chk.checked; });
    b.addEventListener("click", () => { perfil.avisoOk = true; guardar(K.perfil, perfil); modalInicio(); });
  }
  function modalInicio() {
    abrirModal('<span class="kicker">Bienvenida</span><h2 id="modalTit">¿Cuándo empiezas?</h2>' +
      '<p class="suave">Elige el día 1 de tu plan. Puede ser hoy. Podrás cambiarlo luego en Progreso.</p>' +
      '<div class="campo"><label for="inInicio">Fecha de inicio</label><input id="inInicio" type="date" value="' + hoy() + '"></div>' +
      '<div class="campo" style="margin-top:10px"><label for="inNombre">¿Cómo te llamas? (opcional)</label><input id="inNombre" type="text" maxlength="30" autocomplete="off" placeholder="Tu nombre"></div>' +
      '<div class="campo" style="margin-top:10px"><label for="inComida">¿A qué hora sueles desayunar?</label><input id="inComida" type="time" value="' + primeraComida() + '"></div>' +
      '<button class="btn btn-p btn-full" style="margin-top:14px" type="button" id="btnEmpezar">Empezar mi plan</button>');
    $("#btnEmpezar").addEventListener("click", () => {
      const f = $("#inInicio").value, c = $("#inComida").value;
      perfil.inicio = /^\d{4}-\d{2}-\d{2}$/.test(f) ? f : hoy();
      perfil.nombre = $("#inNombre").value.trim().slice(0, 30);
      if (/^\d{2}:\d{2}$/.test(c)) perfil.primeraComida = c;
      guardar(K.perfil, perfil);
      cerrarModal(); pintar();
      if (tieneComunidad() && !perfil.comuVista) setTimeout(() => modalComunidad(true), 250);
    });
  }
  const linkValido = u => typeof u === "string" && /^https:\/\/(chat\.whatsapp\.com|whatsapp\.com|www\.whatsapp\.com)\//.test(u.trim());
  function tieneComunidad() { return typeof COMUNIDAD === "object" && COMUNIDAD && (linkValido(COMUNIDAD.grupo) || linkValido(COMUNIDAD.canal)); }
  function modalComunidad(primeraVez) {
    if (!tieneComunidad()) return;
    if (primeraVez) { perfil.comuVista = true; guardar(K.perfil, perfil); }
    abrirModal('<span class="kicker">Comunidad</span><h2 id="modalTit">' + esc(COMUNIDAD.titulo || "Únete a la comunidad") + '</h2>' +
      '<p class="suave">' + esc(COMUNIDAD.texto || "") + '</p>' +
      (linkValido(COMUNIDAD.grupo) ? '<a class="btn wa-btn btn-full" href="' + esc(COMUNIDAD.grupo.trim()) + '" target="_blank" rel="noopener">Unirme al grupo de WhatsApp</a>' : '') +
      (linkValido(COMUNIDAD.canal) ? '<a class="btn btn-s btn-full" style="margin-top:8px" href="' + esc(COMUNIDAD.canal.trim()) + '" target="_blank" rel="noopener">Seguir el canal de WhatsApp</a>' : '') +
      '<button class="btn btn-borde btn-full" style="margin-top:8px" type="button" data-acc="cerrarModal">Ahora no</button>');
  }
  modal.addEventListener("click", e => { if (e.target.classList.contains("modal-fondo") && perfil.avisoOk && perfil.inicio) cerrarModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden && perfil.avisoOk && perfil.inicio) cerrarModal(); });

  /* ═══════════ arranque ═══════════ */
  const chip = $("#chipPlan");
  chip.textContent = ES_PREMIUM ? "Premium" : "Básico";
  if (ES_PREMIUM) chip.classList.add("premium");

  pintar();
  if (!perfil.avisoOk) modalAviso(true);
  else if (!perfil.inicio) modalInicio();
  else if (tieneComunidad() && !perfil.comuVista) modalComunidad(true);

  setInterval(tic, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { ayuno = leer(K.ayuno, ayuno); pintar(); } });

  /* funciona sin conexión tras la primera carga (solo en http/https) */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
  }
})();
