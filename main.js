const byId = (id) => document.getElementById(id);
const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Theme
const root = document.documentElement;
try {
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
} catch { /* storage is blocked: follow the system theme */ }
if (!root.dataset.theme) {
  root.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
byId("theme").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch { /* not saved */ }
});

// If the photo can't load, the initials behind it show instead.
const photo = byId("photo");
const hidePhoto = () => photo.remove();
if (photo.complete && !photo.naturalWidth) hidePhoto();
photo.addEventListener("error", hidePhoto);

// Query explorer
const KEYWORDS = /\b(SELECT|FROM|JOIN|ON|WHERE|GROUP BY|ORDER BY|HAVING|UNION ALL|WITH|AS|AND|OR|IN|CASE|WHEN|THEN|ELSE|END|DESC|COUNT|SUM|AVG|MAX|MIN|ROUND)\b/g;

function highlight(sql) {
  return sql.split("\n").map((line) => {
    if (line.trim().startsWith("--")) return `<span class="c">${escapeHtml(line)}</span>`;
    return line.split(/('[^']*')/).map((part) => (part.startsWith("'")
      ? `<span class="s">${escapeHtml(part)}</span>`
      : escapeHtml(part).replace(KEYWORDS, '<span class="k">$1</span>'))).join("");
  }).join("\n");
}

function drawBars(question) {
  const chart = byId("chart");
  const most = Math.max(...question.rows.map((row) => row[1]));
  const best = question.rows.findIndex((row) => row[1] === most);
  chart.className = question.rows.length < 5 ? "big" : "";
  chart.innerHTML = question.rows.map(([name, value], i) => `
    <div class="bar${i === best ? " top" : ""}"><span>${escapeHtml(name)}</span>
      <div class="track"><i data-w="${(value / most) * 78}"></i>${value.toFixed(1)}${question.unit}</div></div>`).join("");
  requestAnimationFrame(() => requestAnimationFrame(() => {
    chart.querySelectorAll("i").forEach((bar) => { bar.style.width = `${bar.dataset.w}%`; });
  }));
}

function drawLine(question) {
  const chart = byId("chart");
  chart.className = "";
  const width = Math.max(chart.clientWidth, 260);
  const height = 320;
  const rows = question.rows;
  const x = (i) => 22 + (i * (width - 44)) / (rows.length - 1);
  const y = (value) => 270 - ((value - 140) / 60) * 210;
  const points = rows.map((row, i) => `${x(i).toFixed(1)},${y(row[1]).toFixed(1)}`).join(" ");
  const years = rows.map((row, i) => (i % 6 === 0
    ? `<text x="${x(i)}" y="310" text-anchor="middle">${row[0]}</text>` : "")).join("");
  chart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Average first-innings score by season, from 163 in 2008 to 196 in 2026. The vertical axis starts at 140.">
    <polygon points="${x(0)},285 ${points} ${x(rows.length - 1)},285" fill="var(--pink)" opacity=".14"/>
    <polyline points="${points}" fill="none" stroke="var(--pink)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
    ${years}<text x="0" y="14">Runs, axis starts at 140</text>
    <circle r="8" fill="var(--sun)" stroke="var(--plum)" stroke-width="3"/><text class="val"></text></svg>`;
  const svg = chart.firstElementChild;
  const dot = svg.querySelector("circle");
  const label = svg.querySelector(".val");
  const show = (i) => {
    const [season, value] = rows[i];
    dot.setAttribute("cx", x(i));
    dot.setAttribute("cy", y(value));
    label.textContent = `${season}: ${value.toFixed(0)}`;
    label.setAttribute("x", Math.min(Math.max(x(i), 52), width - 52));
    label.setAttribute("y", y(value) - 18);
    label.setAttribute("text-anchor", "middle");
  };
  show(rows.length - 1);
  svg.addEventListener("pointermove", (event) => {
    const box = svg.getBoundingClientRect();
    const i = Math.round(((event.clientX - box.left - 22) / (width - 44)) * (rows.length - 1));
    show(Math.min(Math.max(i, 0), rows.length - 1));
  });
}

let current = 0;
const draw = () => (QUESTIONS[current].kind === "line" ? drawLine : drawBars)(QUESTIONS[current]);
const tabs = byId("tabs");
tabs.innerHTML = QUESTIONS.map((q, i) => `<button type="button" role="tab" id="tab${i}" aria-controls="panel">${escapeHtml(q.ask)}</button>`).join("");
const buttons = [...tabs.children];

function choose(index) {
  current = index;
  const question = QUESTIONS[index];
  buttons.forEach((button, i) => {
    button.setAttribute("aria-selected", i === index);
    button.tabIndex = i === index ? 0 : -1;
  });
  byId("panel").setAttribute("aria-labelledby", `tab${index}`);
  byId("file").textContent = `${question.file}.sql`;
  byId("sql").innerHTML = highlight(question.sql);
  byId("sql").parentElement.scrollTop = 0;
  byId("answer").textContent = question.answer;
  draw();
}
buttons.forEach((button, i) => button.addEventListener("click", () => choose(i)));
tabs.addEventListener("keydown", (event) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  const next = (current + step + buttons.length) % buttons.length;
  choose(next);
  buttons[next].focus();
});
choose(0);

let lastWidth = innerWidth;
addEventListener("resize", () => {
  if (innerWidth !== lastWidth) { lastWidth = innerWidth; draw(); }
});

// Highlight the section in view
const links = [...document.querySelectorAll(".nav nav a")];
const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (entry.isIntersecting) links.forEach((link) => link.classList.toggle("on", link.hash === `#${entry.target.id}`));
}), { rootMargin: "-45% 0px -50% 0px" });
links.forEach((link) => watcher.observe(document.querySelector(link.hash)));
