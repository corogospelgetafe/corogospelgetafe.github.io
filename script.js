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
  const proximos = (D.conciertos || [])
    .map((c) => ({ ...c, dia: new Date(c.fecha + "T00:00:00") }))
    .filter((c) => c.dia >= hoy)
    .sort((a, b) => a.dia - b.dia);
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
      const semana = c.dia.toLocaleDateString("es-ES", { weekday: "long" });
      info.append(crear("h3", "", c.titulo), crear("p", "", c.lugar),
        crear("p", "", semana[0].toUpperCase() + semana.slice(1) + (c.hora ? " a las " + c.hora : "")));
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

  /* Vídeos: YouTube solo se carga cuando alguien pulsa */
  const idVideo = (u) => ((u || "").match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1];
  const videos = (D.videos || []).filter((v) => idVideo(v.enlace));
  $$("[data-videos]").forEach((caja) => {
    if (!videos.length) return;
    const rejilla = crear("div", "videos");
    videos.forEach((v) => {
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
