/* Funcionamiento de la web. Para cambiar contenidos, edita datos.js */
(function () {
  "use strict";
  const D = typeof DATOS === "undefined" ? {} : DATOS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const crear = (tag, clase, texto) => {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    return e;
  };
  const esWeb = (u) => /^https?:\/\//i.test(u || "");

  /* Menú en móvil */
  const boton = $(".menu-boton"), menu = $("#menu");
  if (boton && menu) {
    const abrir = (si) => {
      boton.setAttribute("aria-expanded", si);
      boton.textContent = si ? "Cerrar" : "Menú";
      menu.classList.toggle("abierto", si);
    };
    boton.addEventListener("click", () => abrir(boton.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("abierto")) { abrir(false); boton.focus(); }
    });
  }

  /* Conciertos */
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const aDia = (f) => new Date(f + "T00:00:00");
  const mayus = (t) => t[0].toUpperCase() + t.slice(1);
  const todos = (D.conciertos || []).map((c) => ({ ...c, dia: aDia(c.fecha) })).sort((a, b) => a.dia - b.dia);
  const proximos = todos.filter((c) => c.dia >= hoy);
  const anteriores = todos.filter((c) => c.dia < hoy).reverse();
  $$("[data-conciertos]").forEach((caja) => {
    if (!proximos.length) return;
    const max = Number(caja.dataset.conciertos) || Infinity;
    const lista = crear("ul", "agenda");
    proximos.slice(0, max).forEach((c) => {
      const li = crear("li");
      const fecha = crear("time", "agenda-fecha");
      fecha.dateTime = c.fecha;
      fecha.append(
        crear("b", "", String(c.dia.getDate())),
        crear("span", "", c.dia.toLocaleDateString("es-ES", { month: "long" })),
        crear("span", "", String(c.dia.getFullYear()))
      );
      const info = crear("div", "agenda-info");
      info.append(crear("h3", "", c.titulo),
        crear("p", "", mayus(c.dia.toLocaleDateString("es-ES", { weekday: "long" })) + (c.hora ? " a las " + c.hora : "")),
        crear("p", "", c.lugar));
      if (c.entrada) info.append(crear("p", "agenda-entrada", c.entrada));
      li.append(fecha, info);
      if (esWeb(c.enlace)) {
        const a = crear("a", "boton boton-rojo", "Entradas e información");
        a.href = c.enlace;
        a.setAttribute("aria-label", "Entradas e información de " + c.titulo);
        li.append(a);
      }
      lista.append(li);
    });
    caja.replaceChildren(lista);
  });
  $$("[data-anteriores]").forEach((caja) => {
    if (!anteriores.length) return;
    const lista = crear("ul", "anteriores");
    anteriores.forEach((c) => {
      const li = crear("li"), t = crear("time", "", c.dia.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }));
      t.dateTime = c.fecha;
      li.append(t, crear("span", "", c.titulo));
      lista.append(li);
    });
    caja.append(lista); caja.hidden = false;
  });
  $$("[data-cartel]").forEach((caja) => {
    const c = D.cartel;
    if (!c || !c.imagen || (c.hasta && aDia(c.hasta) < hoy)) return;
    const a = crear("a"), img = crear("img");
    a.href = c.imagen; img.src = c.imagen; img.alt = c.texto || "Cartel de los próximos conciertos";
    a.append(img); caja.append(a); caja.hidden = false;
  });

  /* Historia de la portada */
  $$("[data-historia]").forEach((caja) => {
    const paginas = (D.historia || []).filter((p) => p.video || p.foto);
    if (!paginas.length) return;
    const DURA_FOTO = 7000;
    const barras = crear("div", "historia-barras"), pie = crear("div", "historia-pie");
    const btn = (clase, nombre) => { const b = crear("button", clase); b.type = "button"; b.setAttribute("aria-label", nombre); return b; };
    const atras = btn("historia-atras", "Anterior"), adelante = btn("historia-adelante", "Siguiente");
    const pausa = btn("historia-pausa", "Pausar"), sonido = crear("button", "historia-sonido", "Activar sonido");
    sonido.type = "button";
    let i = 0, quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, visible = false, mudo = true, pasado = 0, antes = 0;
    const medios = paginas.map((p) => {
      barras.append(crear("i"));
      const m = crear(p.video ? "video" : "img");
      if (p.video) {
        m.muted = true; m.playsInline = true; m.preload = "none"; m.src = p.video;
        if (p.imagen) m.poster = p.imagen;
        m.addEventListener("ended", () => ir(i + 1));
      } else { m.src = p.foto; m.alt = ""; m.loading = "lazy"; }
      m.hidden = true;
      return m;
    });
    const estado = () => {
      const m = medios[i], anda = visible && !quieto;
      if (paginas[i].video) {
        m.muted = mudo;
        if (anda) m.play().catch(() => { if (!mudo) { mudo = true; estado(); } }); else m.pause();
      }
      pausa.classList.toggle("parada", quieto);
      pausa.setAttribute("aria-label", quieto ? "Reproducir" : "Pausar");
      sonido.textContent = mudo ? "Activar sonido" : "Quitar sonido";
      sonido.hidden = !paginas[i].video;
    };
    const ir = (n) => {
      if (paginas[i].video) medios[i].pause();
      i = (n + paginas.length) % paginas.length; pasado = 0;
      medios.forEach((m, k) => { m.hidden = k !== i; });
      if (paginas[i].video) medios[i].currentTime = 0;
      const p = paginas[i];
      pie.replaceChildren(crear("p", "historia-texto", p.texto));
      if (p.proximo && proximos[0]) {
        const c = proximos[0];
        pie.append(crear("p", "", mayus(c.dia.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }).replace(",", "")) + (c.hora ? " a las " + c.hora : "") + ". " + c.titulo));
      }
      if (p.boton && p.enlace) { const a = crear("a", "boton boton-rojo", p.boton); a.href = p.enlace; pie.append(a); }
      [...barras.children].forEach((b, k) => b.style.setProperty("--p", k < i ? 1 : 0));
      const sig = medios[i + 1];
      if (sig && paginas[i + 1].video && visible) sig.preload = "auto";
      estado();
    };
    const reloj = (t) => {
      const m = medios[i], dt = t - antes; antes = t;
      let parte;
      if (paginas[i].video) parte = m.duration ? m.currentTime / m.duration : 0;
      else {
        if (visible && !quieto && dt < 500 && !caja.contains(document.activeElement)) pasado += dt;
        parte = pasado / DURA_FOTO;
      }
      barras.children[i].style.setProperty("--p", Math.min(parte, 1));
      if (!paginas[i].video && parte >= 1) ir(i + 1);
      if (visible) requestAnimationFrame(reloj);
    };
    atras.onclick = () => ir(i - 1);
    adelante.onclick = () => ir(i + 1);
    pausa.onclick = () => { quieto = !quieto; estado(); };
    sonido.onclick = () => { mudo = !mudo; if (!mudo) quieto = false; estado(); };
    caja.replaceChildren(...medios, atras, adelante, barras, pausa, sonido, pie);
    ir(0);
    new IntersectionObserver(([e]) => {
      const v = e.intersectionRatio >= .5;
      if (v === visible) return;
      visible = v; estado();
      if (v) requestAnimationFrame((t) => { antes = t; reloj(t); });
    }, { threshold: [0, .5] }).observe(caja);
  });

  /* Vídeos: YouTube solo se carga cuando alguien pulsa */
  const idVideo = (u) => ((u || "").match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1];
  const videos = (D.videos || []).filter((v) => v.archivo || idVideo(v.enlace));
  $$("[data-videos]").forEach((caja) => {
    if (!videos.length) return;
    const rejilla = crear("div", "videos");
    videos.forEach((v) => {
      if (v.archivo) {
        const fig = crear("figure", "video-propio"), m = crear("video");
        m.src = v.archivo; m.controls = true; m.playsInline = true; m.preload = "none";
        if (v.imagen) m.poster = v.imagen;
        m.setAttribute("aria-label", v.titulo);
        m.addEventListener("play", () => $$("video", rejilla).forEach((o) => { if (o !== m) o.pause(); }));
        fig.append(m, crear("figcaption", "", v.titulo));
        rejilla.append(fig);
        return;
      }
      const id = idVideo(v.enlace), fig = crear("figure"), b = crear("button", "video");
      b.type = "button";
      b.setAttribute("aria-label", "Reproducir " + v.titulo);
      const img = crear("img");
      img.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"; img.alt = ""; img.loading = "lazy";
      b.append(img, crear("span", "play"));
      b.addEventListener("click", () => {
        const f = crear("iframe", "video");
        f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1";
        f.title = v.titulo; f.allow = "autoplay; encrypted-media; picture-in-picture"; f.allowFullscreen = true;
        b.replaceWith(f); f.focus();
      });
      fig.append(b, crear("figcaption", "", v.titulo));
      rejilla.append(fig);
    });
    caja.replaceChildren(rejilla);
  });

  /* Correo y redes */
  $$("[data-correo]").forEach((caja) => {
    if (!D.correo) return;
    const a = crear("a", "", D.correo);
    a.href = "mailto:" + D.correo;
    caja.append(a); caja.hidden = false;
  });
  $$("[data-redes]").forEach((caja) => {
    Object.entries(D.redes || {}).filter(([, u]) => esWeb(u)).forEach(([nombre, u]) => {
      const a = crear("a", "", nombre);
      a.href = u; a.rel = "me noopener"; a.target = "_blank";
      caja.append(a); caja.hidden = false;
    });
  });

  /* Formulario: prepara el mensaje en el programa de correo del visitante */
  const form = $("#formulario");
  if (form) {
    const aviso = $("#aviso"), motivo = new URLSearchParams(location.search).get("motivo");
    if (motivo) $$("option", form).forEach((o) => { if (o.dataset.motivo === motivo) o.selected = true; });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!D.correo) {
        aviso.textContent = "El correo del coro todavía no está publicado, así que el mensaje no se ha enviado.";
        return;
      }
      const f = new FormData(form);
      location.href = "mailto:" + D.correo +
        "?subject=" + encodeURIComponent(f.get("motivo") + " (" + f.get("nombre") + ")") +
        "&body=" + encodeURIComponent(f.get("mensaje") + "\n\n" + f.get("nombre") + (f.get("telefono") ? "\nTeléfono: " + f.get("telefono") : ""));
      aviso.textContent = "Hemos preparado el mensaje en tu programa de correo: solo falta que pulses enviar. Si no se ha abierto, escríbenos a " + D.correo + ".";
    });
  }

  /* Fotos en grande */
  const fotos = $$(".fotos a");
  if (fotos.length && window.HTMLDialogElement) {
    const d = crear("dialog", "visor"), img = crear("img"), pie = crear("p"), barra = crear("div", "visor-barra");
    const ant = crear("button", "", "Anterior"), sig = crear("button", "", "Siguiente"), fin = crear("button", "", "Cerrar");
    let i = 0;
    const ver = (n) => {
      i = (n + fotos.length) % fotos.length;
      const mini = $("img", fotos[i]);
      img.src = fotos[i].href; img.alt = mini.alt; pie.textContent = mini.alt;
    };
    [ant, sig, fin].forEach((b) => { b.type = "button"; });
    ant.onclick = () => ver(i - 1); sig.onclick = () => ver(i + 1); fin.onclick = () => d.close();
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    d.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") ver(i - 1);
      if (e.key === "ArrowRight") ver(i + 1);
    });
    d.setAttribute("aria-label", "Fotos del coro");
    barra.append(ant, sig, fin); d.append(img, pie, barra); document.body.append(d);
    fotos.forEach((a, n) => a.addEventListener("click", (e) => { e.preventDefault(); ver(n); d.showModal(); }));
  }
})();
