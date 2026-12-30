// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  const turn = (k, a, y) => $(k).setAttribute("transform", `rotate(${a} 0 ${y})`);
  const walk = (k, a) => { turn(k + "l", a, -124); turn(k + "r", -a, -124); turn(k + "a", -a, -216); turn(k + "b", a, -216); };
  // Long lines, round lines, sunrise, and a person who does not look
  function scene(p) {
    const a = part(p, 0.02, 0.24), b = part(p, 0.24, 0.6), day = part(p, 0.52, 0.7), g = part(p, 0.76, 0.96), hit = g > 0.4, len = (k, v) => ($(k).style.strokeDashoffset = 100 - v * 100); len("w1", a); len("w2", b); $("dy").style.opacity = day; $("mn").setAttribute("cy", 100 + p * 60);
    $("wv").style.opacity = hit ? 0 : 1; const w = $(b > 0 ? "w2" : "w1"), L = w.getTotalLength(), q = w.getPointAtLength(L * Math.min(0.999, b > 0 ? b : a)); let x = q.x, y = q.y; if (b >= 1) { const m = part(p, 0.6, 0.66); x += (300 - x) * m; y += (270 - y) * m; }
    const px = -80 + g * 470; if (hit) { x = px + 6; y = 184; } $("sp").setAttribute("transform", `translate(${x} ${y}) scale(${hit ? 0.42 : 0.56}) rotate(${b < 1 ? Math.sin(p * 400) * 6 : 0})`);
    $("pe").setAttribute("transform", `translate(${px} 536) scale(.98)`); walk("w", g > 0 && g < 1 ? Math.sin(p * 200) * 26 : 0); if (hit) { turn("wa", -130 + Math.sin(p * 300) * 24, -216); turn("wb", -110 - Math.sin(p * 300) * 24, -216); } $("fa").style.opacity = hit ? 1 : 0;
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
