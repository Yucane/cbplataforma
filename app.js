const $ = s => document.querySelector(s);
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const data = { servico: "", dia: "", hora: "", nome: "", email: "", mensagem: "" };

/* ---------- balança ---------- */
const chosen = new Set(), answered = new Set();
let angle = 0, speed = 0, running = false;

function place() {
  const box = $("#scale"), beam = $("#beam"), half = beam.offsetWidth / 2, cx = box.offsetWidth / 2, cy = beam.offsetTop + 5;
  const rad = angle * Math.PI / 180;
  beam.style.transform = `rotate(${angle}deg)`;
  [["#panL", -1], ["#panR", 1]].forEach(([id, side]) => {
    const pan = $(id);
    pan.style.transform = `translate(${cx + side * half * Math.cos(rad) - pan.offsetWidth / 2}px, ${cy + side * half * Math.sin(rad)}px)`;
  });
}
function swing() {
  // negativo: o lado esquerdo (problemas) desce
  const goal = Math.max(-14, (answered.size - chosen.size) * 7);
  if (calm) { angle = goal; return place(); }
  if (running) return;
  running = true;
  (function step() {
    const g = Math.max(-14, (answered.size - chosen.size) * 7);
    speed = (speed + (g - angle) * .018) * .93;
    angle += speed; place();
    if (Math.abs(speed) > .01 || Math.abs(g - angle) > .05) requestAnimationFrame(step);
    else { angle = g; place(); running = false; }
  })();
}
function verdict() {
  const v = $("#verdict"), open = [...chosen].filter(i => !answered.has(i));
  v.textContent = "";
  if (!chosen.size) return v.append(el("p", { textContent: "A balança está à espera. Escolha um problema." }));
  if (open.length) {
    const i = open[0];
    v.append(el("p", { textContent: `${AREAS[i].problema} pesa. A nossa resposta: ${AREAS[i].nome}.` }),
      el("button", { className: "act", textContent: "Equilibrar a balança", onclick: () => { answered.add(i); block("#panR", i, AREAS[i].nome); verdict(); swing(); } }));
    return;
  }
  v.append(el("p", { textContent: "Equilíbrio reposto. Falemos do seu caso." }),
    el("button", { className: "act", textContent: "Abrir o meu processo", onclick: () => open_case([...chosen].map(i => AREAS[i].problema).join(", ")) }));
}
function block(pan, i, text) {
  const s = el("span", { textContent: text }); s.dataset.i = i; $(`${pan} .load`).append(s);
}
AREAS.forEach((a, i) => {
  const b = el("button", { type: "button", textContent: a.problema });
  b.setAttribute("aria-pressed", false);
  b.onclick = () => {
    if (chosen.has(i)) {
      chosen.delete(i); answered.delete(i);
      document.querySelectorAll(`.load [data-i="${i}"]`).forEach(x => x.remove());
    } else {
      // no máximo três de cada vez, para caber no prato
      if (chosen.size === 3) return $("#verdict p").textContent = "Três de cada vez. Toque num problema escolhido para o retirar.";
      chosen.add(i); block("#panL", i, a.problema);
    }
    b.setAttribute("aria-pressed", chosen.has(i));
    verdict(); swing();
  };
  $("#problems").append(b);
});
addEventListener("resize", place);

/* ---------- áreas ---------- */
AREAS.forEach(a => {
  const d = el("details", { name: "area" });
  d.innerHTML = `<summary>${a.nome}</summary><div class="body"><div><p>${a.texto}</p><button class="act">Consultar sobre esta área</button></div><ul>${a.itens.map(x => `<li>${x}</li>`).join("")}</ul></div>`;
  d.querySelector("button").onclick = () => open_case(a.nome);
  $("#list").append(d);
});

/* ---------- relógios ---------- */
PAISES.forEach(([pais, cidade, zone]) => {
  const d = el("div");
  d.innerHTML = `<time></time><strong>${pais}</strong><span>Hora de ${cidade}</span>`;
  d.dataset.zone = zone; $("#clocks").append(d);
});
function tick() {
  [...$("#clocks").children].forEach(d => d.firstChild.textContent = new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit", timeZone: d.dataset.zone }));
}
tick(); setInterval(tick, 5000);

/* ---------- processo ---------- */
function choice(parent, html, value, key) {
  const b = el("button", { type: "button", innerHTML: html });
  b.setAttribute("aria-pressed", false);
  b.onclick = () => {
    data[key] = value;
    [...parent.children].forEach(x => x.setAttribute("aria-pressed", x === b));
    paint();
  };
  parent.append(b);
}
SERVICOS.forEach(s => choice($("#services"), s, s, "servico"));
HORAS.forEach(h => choice($("#hours"), h, h, "hora"));
for (let d = new Date(), n = 0; n < 10;) {
  d.setDate(d.getDate() + 1);
  if (d.getDay() % 6 === 0) continue;
  const long = d.toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" });
  choice($("#days"), `${d.toLocaleDateString("pt-PT", { weekday: "short" }).replace(".", "")}<b>${d.getDate()}</b>${d.toLocaleDateString("pt-PT", { month: "short" }).replace(".", "")}`, long, "dia");
  n++;
}
const when = () => data.dia && data.hora ? `${data.dia}, ${data.hora}` : data.dia || data.hora;
function paint() {
  document.querySelectorAll("#paper dd").forEach(d => d.textContent = d.dataset.k === "quando" ? when() : data[d.dataset.k]);
  $("#stamp").classList.remove("on"); $("#error").textContent = "";
}
$("#form").oninput = e => { if (e.target.name in data) { data[e.target.name] = e.target.value; paint(); } };
function open_case(topic) {
  data.mensagem = `Gostaria de falar sobre: ${topic}.`;
  $("[name=mensagem]").value = data.mensagem; paint();
  $("#processo").scrollIntoView();
}
$("#form").onsubmit = e => {
  e.preventDefault();
  if (!data.servico || !data.dia || !data.hora) return $("#error").textContent = "Escolha o serviço, o dia e a hora para enviar.";
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const text = `Pedido de consulta\nServiço: ${data.servico}\nData preferida: ${when()} (${zone})\nNome: ${data.nome}\nEmail: ${data.email}\n\n${data.mensagem}`;
  $("#stamp").classList.add("on");
  open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  $("#error").textContent = "Carregue em enviar no WhatsApp para concluir o pedido.";
};

$("#wa").href = `https://wa.me/${CONFIG.whatsapp}`;
FAQ.forEach(([q, a]) => {
  const d = el("details");
  d.append(el("summary", { textContent: q }), el("p", { textContent: a }));
  $("#faq").append(d);
});
verdict(); place();
document.fonts.ready.then(place);
