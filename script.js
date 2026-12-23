const root = document.documentElement;
const nav = document.querySelector("nav");
const menu = document.querySelector("#menu");
const theme = document.querySelector("#theme");
const links = [...nav.querySelectorAll("a"), document.querySelector(".talk")];
const sections = links.map(link => document.querySelector(link.hash));

function setTheme(dark) {
  root.classList.toggle("dark", dark);
  theme.querySelector("use").setAttribute("href", dark ? "#sun" : "#moon");
  theme.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}

try { setTheme(localStorage.getItem("vinya-theme") === "dark"); } catch {}
theme.addEventListener("click", () => {
  const dark = !root.classList.contains("dark");
  setTheme(dark);
  try { localStorage.setItem("vinya-theme", dark ? "dark" : "light"); } catch {}
});

function toggleNav(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}

menu.addEventListener("click", () => toggleNav(!nav.classList.contains("open")));
document.addEventListener("click", e => {
  if (!menu.contains(e.target)) toggleNav(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggleNav(false);
    menu.focus();
  }
});
document.addEventListener("focusin", e => {
  if (!e.target.closest("header")) toggleNav(false);
});
matchMedia("(max-width: 880px)").addEventListener("change", () => toggleNav(false));

let active = -1;
function highlightSection() {
  const atEnd = window.scrollY + innerHeight >= root.scrollHeight - 3;
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= innerHeight * .35 || atEnd) current = index;
  });
  if (current !== active) {
    links[active]?.removeAttribute("aria-current");
    links[current].setAttribute("aria-current", "location");
    active = current;
  }
}
highlightSection();
window.addEventListener("scroll", highlightSection, {passive:true});
window.addEventListener("resize", highlightSection);

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("ready");
    observer.unobserve(entry.target);
  });
}, {threshold:.04});
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

const dialog = document.querySelector("dialog");
const body = document.querySelector("#project-body");
dialog.addEventListener("keydown", event => {
  if (event.key === "Escape") dialog.close();
});
dialog.querySelector("button").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

document.querySelectorAll(".projects .details").forEach(card => {
  const controls = document.createElement("div");
  controls.className = "project-links";
  const button = document.createElement("button");
  button.textContent = "View details";
  button.setAttribute("aria-label", "View details: " + card.querySelector("h3").textContent);
  button.setAttribute("aria-haspopup", "dialog");
  controls.append(button, card.querySelector("a"));
  card.append(controls);
  button.addEventListener("click", () => {
    const content = card.cloneNode(true);
    content.querySelector("button").remove();
    content.querySelector("h3").id = "project-title";
    content.querySelector(".extra").hidden = false;
    body.replaceChildren(content);
    dialog.showModal();
  });
});

const email = document.querySelector(".email a");
const feedback = document.querySelector("#feedback");
let clearFeedback;
document.querySelector("#copy-email").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(email.textContent);
    feedback.textContent = "Email address copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = "Email selected. Use your device’s Copy command.";
  }
  clearTimeout(clearFeedback);
  clearFeedback = setTimeout(() => { feedback.textContent = ""; }, 4000);
});
const githubUsername = "vinya154";

async function fetchGitHubProjects() {
  try {
    const response = await fetch(
      `https://api.github.com/users/${githubUsername}/repos?sort=created&direction=desc&per_page=100`
    );

    if (!response.ok) {
      throw new Error("Unable to fetch projects");
    }

    const repos = await response.json();

    const container = document.getElementById("github-projects");

    const existingProjects = [
      "skillbridge",
      "image-processing-app",
      "ai_photo_editor"
    ];

    repos.forEach(repo => {
      if (existingProjects.includes(repo.name.toLowerCase())) {
        return;
      }

      const card = document.createElement("article");

      card.innerHTML = `
        <div class="cover github-cover">
          <svg>
            <use href="#github"></use>
          </svg>
        </div>

        <div class="details">
          <time></time>
          <h3></h3>
          <p></p>
          <p class="stack"></p>

          <a target="_blank" rel="noopener">
            View on GitHub ↗
          </a>
        </div>
      `;

      card.querySelector("h3").textContent =
        repo.name.replace(/[-_]/g, " ");

      card.querySelector("p").textContent =
        repo.description || "Explore this project on GitHub.";

      card.querySelector(".stack").textContent =
        repo.language || "Other";

      card.querySelector("time").textContent =
        new Date(repo.created_at).toLocaleDateString("en-IN", {
          month: "long",
          year: "numeric"
        });

      card.querySelector("a").href = repo.html_url;

      container.appendChild(card);
    });

  } catch (error) {
    console.error("GitHub Error:", error);
  }
}

fetchGitHubProjects();