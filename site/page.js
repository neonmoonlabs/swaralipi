(() => {
  const phone = /Android/i.test(navigator.userAgent);
  document.documentElement.classList.toggle("android", phone);
  document.documentElement.classList.toggle("apple", /iPhone|iPad|Macintosh/i.test(navigator.userAgent));
  const root = document.documentElement, mode = document.querySelector(".mode"), tint = document.querySelector("meta[name=theme-color]");
  const paint = () => { tint.content = root.classList.contains("sada") ? "#ffffff" : "#08080a"; };
  const turn = to => { root.classList.remove("kalo", "sada"); root.classList.add(to); paint(); };
  mode.addEventListener("click", () => {
    const to = root.classList.contains("sada") ? "kalo" : "sada";
    turn(to);
    try { localStorage.mode = to; } catch {}
  });
  addEventListener("storage", e => { if (e.key === "mode" && (e.newValue === "kalo" || e.newValue === "sada")) turn(e.newValue); });
  addEventListener("pageshow", e => { if (e.persisted) try { if (localStorage.mode) turn(localStorage.mode); } catch {} });
  paint();
  const out = document.querySelector(".out span"), picks = [...document.querySelectorAll(".pick button")];
  for (const b of picks) b.addEventListener("click", () => {
    for (const o of picks) o.setAttribute("aria-pressed", o === b);
    out.textContent = b.dataset.text; out.lang = b.dataset.lang; out.dir = b.dataset.lang === "ar" ? "rtl" : "ltr";
  });
  const film = document.querySelector(".film"), still = film && film.querySelector("a");
  const show = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    stop();
    let v = film.querySelector("video");
    if (!v) {
      v = document.createElement("video");
      v.controls = v.playsInline = true; v.tabIndex = 0;
      let whole = false;
      v.addEventListener("error", async () => {
        if (whole) return;
        whole = true;
        try { v.src = URL.createObjectURL(await (await fetch(still.href)).blob()); await v.play(); } catch {}
      });
      v.src = still.href;
      still.replaceWith(v);
    }
    v.play().catch(() => {});
    if (e.currentTarget !== still) film.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
    v.focus({ preventScroll: true });
  };
  if (still) for (const a of [still, ...document.querySelectorAll(".see")]) a.addEventListener("click", show);
  const box = document.querySelector(".live");
  let peek, near = false, gone = false, wait;
  const sync = () => {
    if (gone || !near || box?.matches(".on, .busy")) peek?.pause();
    else if (!peek) load();
    else if (peek.src) peek.play().catch(() => {});
  };
  const load = async () => {
    const v = peek = document.createElement("video");
    v.muted = v.loop = v.playsInline = v.disablePictureInPicture = true; v.tabIndex = -1; v.setAttribute("aria-hidden", "true");
    v.addEventListener("playing", () => v.classList.add("on"));
    still.insertBefore(v, still.querySelector("span"));
    try {
      const r = await fetch(still.href.replace(".mp4", "-peek.mp4"));
      if (!r.ok) return;
      const clip = await r.blob();
      if (gone) return;
      v.src = URL.createObjectURL(clip); sync();
    } catch {}
  };
  const stop = () => {
    gone = true;
    if (!peek) return;
    peek.pause(); URL.revokeObjectURL(peek.src); peek.removeAttribute("src"); peek.load(); peek.remove();
  };
  if (still && !matchMedia("(prefers-reduced-motion:reduce)").matches && !navigator.connection?.saveData) {
    new IntersectionObserver(seen => {
      clearTimeout(wait);
      if (seen.at(-1).intersectionRatio >= .5) wait = setTimeout(() => { near = true; sync(); }, 900);
      else { near = false; sync(); }
    }, { threshold: .5 }).observe(film);
    if (box) new MutationObserver(sync).observe(box, { attributeFilter: ["class"] });
  }
  if (!box) return;
  const key = box.querySelector(".key"), label = key.querySelector("span"), words = [...box.querySelectorAll(".heard i")], made = box.querySelector("#made");
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, rest = ms => new Promise(r => setTimeout(r, ms));
  let held = false, run = 0;
  const finish = () => { box.classList.remove("on", "busy"); label.textContent = label.dataset.rest; for (const w of words) w.classList.remove("no"); made.textContent = made.dataset.text; };
  const play = async () => {
    const me = ++run;
    box.classList.add("on"); box.classList.remove("busy"); label.textContent = label.dataset.hear; made.textContent = "";
    for (const w of words) w.classList.add("no");
    await rest(250);
    for (const w of words) { if (me !== run) return; w.classList.remove("no"); await rest(130); }
    while (held && me === run) await rest(60);
    if (me !== run) return;
    box.classList.remove("on"); box.classList.add("busy"); label.textContent = label.dataset.write;
    await rest(700);
    if (me === run) finish();
  };
  const hold = on => { if (held === on) return; held = on; if (on) play(); };
  key.addEventListener("pointerdown", e => { key.setPointerCapture(e.pointerId); hold(true); });
  for (const n of ["pointerup", "pointercancel", "blur"]) key.addEventListener(n, () => hold(false));
  key.addEventListener("contextmenu", e => e.preventDefault());
  key.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); hold(true); } });
  key.addEventListener("keyup", () => hold(false));
  addEventListener("keydown", e => { if (e.key === "F9") { e.preventDefault(); hold(true); } });
  addEventListener("keyup", e => { if (e.key === "F9") hold(false); });
  addEventListener("blur", () => hold(false));
  if (!calm) new IntersectionObserver((seen, eye) => { if (seen.some(s => s.isIntersecting)) { eye.disconnect(); setTimeout(play, 400); } }, { threshold: .6 }).observe(box);
})();
