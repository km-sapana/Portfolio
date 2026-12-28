// Theme button and project filter.
const root = document.documentElement;
const themeButton = document.getElementById("theme");

function isDark() {
  return root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
}

function labelButton() {
  themeButton.textContent = isDark() ? "Light" : "Dark";
  themeButton.setAttribute("aria-label", `Switch to ${isDark() ? "light" : "dark"} theme`);
}

try {
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
} catch { /* storage is blocked: follow the system theme */ }
labelButton();

themeButton.addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch { /* not saved */ }
  labelButton();
});

const filters = document.querySelectorAll(".filters button");
filters.forEach((button) => button.addEventListener("click", () => {
  filters.forEach((other) => other.setAttribute("aria-pressed", other === button));
  document.querySelectorAll("article").forEach((project) => {
    project.hidden = button.dataset.f !== "all"
      && !project.dataset.tags.split(" ").includes(button.dataset.f);
  });
}));
