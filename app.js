const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove("show"), 3500);
}

/* ---------- navegação, tema, progresso, animações ---------- */
document.documentElement.classList.add("js");
if (store.get("light", false)) document.documentElement.classList.add("light");
$("#theme").onclick = () => store.set("light", document.documentElement.classList.toggle("light"));
$("#menu").onclick = () => $("#menu").setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
$("#nav").addEventListener("click", e => { if (e.target.closest("a,#openPanel")) $("#nav").classList.remove("open"); });
addEventListener("scroll", () => {
  const h = document.documentElement;
  $("#progress").style.width = (100 * h.scrollTop / (h.scrollHeight - h.clientHeight)) + "%";
}, { passive: true });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); } }), { threshold: .08 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* ---------- áreas ---------- */
function showArea(i) {
  const a = AREAS[i];
  [...$("#tabs").children].forEach((b, j) => b.setAttribute("aria-selected", i === j));
  $("#detail").innerHTML = `<div class="in"><p class="kicker">Área ${String(i + 1).padStart(2, "0")}</p><h3>${a.nome}</h3><p>${a.texto}</p><ul>${a.itens.map(x => `<li>${x}</li>`).join("")}</ul><a class="btn" href="#marcar">Falar sobre esta área</a></div>`;
  $("#detail a").onclick = () => { data.mensagem = `Tenho interesse na área: ${a.nome}.`; renderBooking(); };
}
AREAS.forEach((a, i) => {
  const b = document.createElement("button");
  b.role = "tab"; b.innerHTML = `<span>${String(i + 1).padStart(2, "0")}</span>${a.nome}`; b.onclick = () => showArea(i);
  $("#tabs").append(b);
});

/* ---------- globo ---------- */
const gc = $("#globe"), g = gc.getContext("2d"), rad = Math.PI / 180;
let lon = 10, lat = 15, target = null, drag = null;
const sphere = [];
for (let a = -80; a <= 80; a += 8) for (let o = -180; o < 180; o += 8 / Math.max(.25, Math.cos(a * rad))) sphere.push([a, o]);
function project(a, o, R) {
  const f = a * rad, l = (o - lon) * rad, p = lat * rad;
  return [R * Math.cos(f) * Math.sin(l), -R * (Math.cos(p) * Math.sin(f) - Math.sin(p) * Math.cos(f) * Math.cos(l)), Math.sin(p) * Math.sin(f) + Math.cos(p) * Math.cos(f) * Math.cos(l)];
}
(function spin() {
  const s = gc.clientWidth, q = devicePixelRatio || 1;
  if (gc.width !== Math.round(s * q)) gc.width = gc.height = Math.round(s * q);
  if (target) {
    const d = ((target[1] - lon + 540) % 360) - 180;
    lon += d * .07; lat += (target[0] - lat) * .07;
  } else if (!drag && !calm) lon += .06;
  const R = s * .42;
  g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, s, s); g.translate(s / 2, s / 2);
  g.strokeStyle = "#c2a26666"; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
  for (const [a, o] of sphere) {
    const [x, y, z] = project(a, o, R);
    if (z > 0) { g.fillStyle = `rgba(194,162,102,${.15 + z * .5})`; g.fillRect(x, y, 2, 2); }
  }
  g.font = "600 14px Inter, sans-serif";
  for (const [n, a, o] of PAISES) {
    const [x, y, z] = project(a, o, R);
    if (z <= 0) continue;
    g.strokeStyle = "#c2a266"; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke();
    g.fillStyle = "#c2a266"; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
    g.fillStyle = getComputedStyle(document.body).color; g.fillText(n, x + 10, y - 8);
  }
  requestAnimationFrame(spin);
})();
gc.onpointerdown = e => { drag = [e.clientX, e.clientY]; target = null; gc.setPointerCapture(e.pointerId); };
gc.onpointermove = e => {
  if (!drag) return;
  lon -= (e.clientX - drag[0]) * .4; lat = Math.max(-60, Math.min(60, lat + (e.clientY - drag[1]) * .3));
  drag = [e.clientX, e.clientY];
};
gc.onpointerup = gc.onpointercancel = () => drag = null;
PAISES.forEach(([n, a, o]) => {
  const b = document.createElement("button");
  b.textContent = n;
  b.onclick = () => {
    target = [a, o];
    [...$("#places").children].forEach(x => x.setAttribute("aria-pressed", x === b));
    $("#placeText").textContent = `Consultas e parcerias em ${n}.`;
  };
  $("#places").append(b);
});

/* ---------- assistente ---------- */
const QUIZ = [
  ["Quem é você?", ["Instituição pública", "Organização ou ONG", "Universidade ou investigador", "Particular"]],
  ["O que procura?", ["Resolver um problema concreto", "Um estudo ou análise", "Capacitar uma equipa", "Criar uma parceria"]]
];
let answers = [];
function renderQuiz() {
  const q = $("#quiz"), n = answers.length;
  if (n < QUIZ.length) {
    q.innerHTML = `<div class="bar"><i style="width:${n / QUIZ.length * 100}%"></i></div><div class="in"><h3>${QUIZ[n][0]}</h3><div class="options">${QUIZ[n][1].map((o, i) => `<button data-i="${i}">${o}</button>`).join("")}</div></div>`;
    q.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { answers.push(+b.dataset.i); renderQuiz(); });
    return;
  }
  const s = SERVICOS[answers[1]];
  q.innerHTML = `<div class="bar"><i style="width:100%"></i></div><div class="in"><p>Recomendamos:</p><h2>${s}</h2><button class="btn" id="use">Marcar este serviço</button><button class="btn outline" id="again">Recomeçar</button></div>`;
  $("#again").onclick = () => { answers = []; renderQuiz(); };
  $("#use").onclick = () => {
    data.servico = s; data.mensagem = `Perfil: ${QUIZ[0][1][answers[0]]}. Objetivo: ${QUIZ[1][1][answers[1]]}.`;
    step = 1; renderBooking(); $("#marcar").scrollIntoView();
  };
}

/* ---------- marcação ---------- */
let step = 0, month = new Date(); month.setDate(1);
let data = { servico: "", dia: "", hora: "", nome: "", email: "", mensagem: "" };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const pretty = s => new Date(s + "T12:00").toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" });

function calendar() {
  const y = month.getFullYear(), m = month.getMonth(), today = iso(new Date());
  let h = `<div class="calhead"><button class="ghost" id="prev" aria-label="Mês anterior">‹</button><b>${month.toLocaleDateString("pt-PT", { month: "long", year: "numeric" })}</b><button class="ghost" id="next" aria-label="Mês seguinte">›</button></div><div class="cal">`;
  h += ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map(d => `<span>${d}</span>`).join("");
  h += "<span></span>".repeat((new Date(y, m, 1).getDay() + 6) % 7);
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const date = new Date(y, m, d), k = iso(date), off = k <= today || date.getDay() % 6 === 0;
    h += `<button data-day="${k}" ${off ? "disabled" : ""} aria-pressed="${k === data.dia}">${d}</button>`;
  }
  return h + "</div>";
}

function renderBooking() {
  [...$("#steps").children].forEach((li, i) => li.classList.toggle("on", i <= step));
  const box = $("#booking"), back = `<button class="btn outline" id="back">Voltar</button>`;
  if (step === 0) {
    box.innerHTML = `<div class="in"><h3>Escolha o serviço</h3><div class="options">${SERVICOS.map(s => `<button aria-pressed="${s === data.servico}">${s}</button>`).join("")}</div></div>`;
    box.querySelectorAll(".options button").forEach(b => b.onclick = () => { data.servico = b.textContent; step = 1; renderBooking(); });
  } else if (step === 1) {
    box.innerHTML = `${calendar()}<div class="slots">${HORAS.map(t => `<button aria-pressed="${t === data.hora}">${t}</button>`).join("")}</div><p class="note">Horário preferido (hora de ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}), sujeito a confirmação.</p><div class="actions">${back}<button class="btn" id="go" ${data.dia && data.hora ? "" : "disabled"}>Continuar</button></div>`;
    $("#prev").onclick = () => { month.setMonth(month.getMonth() - 1); renderBooking(); };
    $("#next").onclick = () => { month.setMonth(month.getMonth() + 1); renderBooking(); };
    box.querySelectorAll("[data-day]").forEach(b => b.onclick = () => { data.dia = b.dataset.day; renderBooking(); });
    box.querySelectorAll(".slots button").forEach(b => b.onclick = () => { data.hora = b.textContent; renderBooking(); });
    $("#go").onclick = () => { step = 2; renderBooking(); };
  } else if (step === 2) {
    box.innerHTML = `<form class="in"><label>Nome<input name="nome" required value="${esc(data.nome)}"></label><label>Email<input name="email" type="email" required value="${esc(data.email)}"></label><label>Mensagem<textarea name="mensagem" rows="4">${esc(data.mensagem)}</textarea></label><div class="actions"><button type="button" class="btn outline" id="back">Voltar</button><button class="btn">Rever pedido</button></div></form>`;
    const f = box.querySelector("form");
    f.oninput = e => data[e.target.name] = e.target.value;
    f.onsubmit = e => { e.preventDefault(); step = 3; renderBooking(); };
  } else {
    box.innerHTML = `<div class="in"><dl><dt>Serviço</dt><dd>${data.servico}</dd><dt>Data</dt><dd>${pretty(data.dia)}, ${data.hora}</dd><dt>Nome</dt><dd>${esc(data.nome)}</dd><dt>Email</dt><dd>${esc(data.email)}</dd><dt>Mensagem</dt><dd>${esc(data.mensagem) || "—"}</dd></dl><div class="actions">${back}<span><button class="btn" data-via="whatsapp">Enviar por WhatsApp</button></span></div></div>`;
    box.querySelectorAll("[data-via]").forEach(b => b.onclick = send);
  }
  const bk = $("#back"); if (bk) bk.onclick = () => { step--; renderBooking(); };
}

function send() {
  const fuso = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const text = `Pedido de consulta\nServiço: ${data.servico}\nData: ${pretty(data.dia)}, ${data.hora} (${fuso})\nNome: ${data.nome}\nEmail: ${data.email}\n\n${data.mensagem}`;
  open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  store.set("pedidos", [...store.get("pedidos", []), { ...data, id: Date.now() }]);
  renderList(); toast("Carregue em enviar no WhatsApp para concluir.");
  data = { servico: "", dia: "", hora: "", nome: "", email: "", mensagem: "" }; step = 0; renderBooking();
}

/* ---------- painel de pedidos ---------- */
function renderList() {
  const l = store.get("pedidos", []);
  $("#count").textContent = l.length;
  $("#list").innerHTML = l.length ? l.map(p => `<div class="item"><b>${esc(p.servico)}</b><p>${esc(pretty(p.dia))}, ${esc(p.hora)}</p><button class="ghost" data-id="${+p.id}">Remover</button></div>`).join("") : "<p>Ainda não há pedidos.</p>";
  $("#list").querySelectorAll("[data-id]").forEach(b => b.onclick = () => { store.set("pedidos", store.get("pedidos", []).filter(p => p.id !== +b.dataset.id)); renderList(); });
}
function panel(open) { $("#panel").classList.toggle("open", open); $("#panel").inert = !open; }
$("#openPanel").onclick = () => panel(true);
$("#closePanel").onclick = () => panel(false);
addEventListener("keydown", e => { if (e.key === "Escape") panel(false); });

$("#faq").innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");
showArea(0); renderQuiz(); renderBooking(); renderList();
