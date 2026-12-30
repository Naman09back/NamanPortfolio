import { sprite } from "./sprites.js";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/caveat";
import "./style.css";
import { mountGallery } from "./gallery.js";
import "./pixels.js";
import "./activity.js";
import {
  createIcons,
  ArrowUpRight,
  Download,
  ArrowDown,
  ChevronsDown,
  Copy,
  Menu,
  Mail,
  MapPin,
} from "lucide";
import { faGithub, faLinkedinIn } from "@fortawesome/free-brands-svg-icons";
const $ = (s) => document.querySelector(s);
const github = "https://github.com/Naman09back";
const email = "pathaknaman444@gmail.com";
function icon({ icon: [w, h, , , d] }) {
  return (
    '<svg viewBox="0 0 ' +
    w +
    " " +
    h +
    '" fill="currentColor"><path d="' +
    d +
    '"/></svg>'
  );
}
document.querySelectorAll(".social").forEach(
  (el) =>
    (el.innerHTML = `
<a aria-label="GitHub" href="${github}" target="_blank">${icon(faGithub)}</a>
<a aria-label="LinkedIn" href="https://www.linkedin.com/in/pathaknaman/" target="_blank">${icon(faLinkedinIn)}</a>
<a aria-label="Email" href="mailto:${email}"><i data-lucide="mail"></i></a>
<div class="location"><i data-lucide="map-pin"></i> Indore, India</div>`),
);
createIcons({
  icons: {
    ArrowUpRight,
    Download,
    ArrowDown,
    ChevronsDown,
    Copy,
    Menu,
    Mail,
    MapPin,
  },
});
const menu = $("#menu"),
  links = $("#links");
function toggle(open) {
  menu.setAttribute("aria-expanded", open);
  links.classList.toggle("open", open);
}
document.addEventListener("click", (e) =>
  toggle(menu.contains(e.target) && !links.classList.contains("open")),
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggle(false);
});
function update() {
  let section = [...document.querySelectorAll("main > section")]
    .filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.32)
    .pop();
  for (let a of links.children)
    a.classList.toggle("active", a.hash === "#" + section?.id);
}
addEventListener("scroll", update);
update();
document.querySelectorAll("#contact .copy").forEach((button) => {
  button.onclick = async function () {
    const link = button.previousElementSibling;
    let old = this.innerHTML;
    try {
      await navigator.clipboard.writeText(
        link.getAttribute("href").split(":")[1],
      );
      this.textContent = "✓";
    } catch {
      window.getSelection().selectAllChildren(link);
      return;
    }
    this.disabled = true;
    setTimeout(() => {
      this.innerHTML = old;
      this.disabled = false;
    }, 1600);
  };
});
const projects = [
  [
    "AniCare",
    "AniCare",
    "A veterinary clinic platform where a QR tag connects a pet to its records. I split appointments, billing and inventory across services and used role-based permissions to control who can see clinical details.",
    "React TypeScript Node.js PostgreSQL Docker",
    "Pet passport · Luna",
    "Switch role",
    [
      "Pet owner\nLuna • Golden Retriever • 4 years\nNext visit → 12 May",
      "Veterinarian\nLuna • Clinical record\nVaccination due → 12 May\nPrescription history → 3 entries",
      "Billing staff\nLuna • Invoice #042\n₹850 paid • Clinical notes hidden",
    ],
  ],
  [
    "Safka",
    "Safka",
    "I built a Kafka-inspired broker in Rust. It writes events to disk, restores partition offsets after a restart, and rebalances partitions when consumers join or leave. Publish events here to see round-robin routing in action.",
    "Rust Tokio TCP NDJSON",
    "events.log",
    "Publish event",
  ],
  [
    "ChatWithMe",
    "chatWithMe",
    "A real-time workspace with team channels, private messages and live presence. I used Socket.IO for messaging and pre-signed S3 URLs for private file transfers.",
    "React Node.js Socket.IO MongoDB AWS",
    "●  #general",
    "Send",
  ],
  [
    "Kodrise",
    "kodrise",
    "A staffing website with a custom Sanity dashboard. Recruiters can update job listings and publish content without touching the Next.js code.",
    "Next.js TypeScript Sanity React",
    "Job dashboard",
    "Publish role",
    [
      "Frontend Developer\nRemote • Full-time\nStatus → Draft",
      "Frontend Developer\nRemote • Full-time\nStatus → Live on careers page",
    ],
  ],
  [
    "PeopleHub",
    "HR-utility-people-hub",
    "A Flutter HR companion that puts leave balances, company holidays and team milestones in one place. Employees can check the calendar and request annual leave.",
    "Flutter Dart Material-3",
    "Annual leave",
    "Request one day",
    [
      "Available → 12 days\nPending → 0 days",
      "Available → 11 days\nPending → 1 day\nRequest submitted",
    ],
  ],
];
const tags = (s) =>
  '<div class="tags">' +
  s
    .split(" ")
    .map((t) => "<span>" + t.replaceAll("-", " ") + "</span>")
    .join("") +
  "</div>";
function show(i) {
  const [name, repo, desc, tech, title, action, states] = projects[i];
  Array.from($("#tabs").children).forEach((el, n) =>
    el.setAttribute("aria-pressed", n === i),
  );
  $("#project").innerHTML =
    `<div class="project-copy"><h3>${name}</h3><p>${desc}</p>${tags(tech)}<div class="project-actions"><button class="try-demo" aria-pressed="false">Try demo</button><a href="${github}/${repo}" target="_blank">View on GitHub ↗</a></div></div>
<div class="preview">
<div class="frame"><div class="chrome"><i aria-hidden="true"></i><div class="title"></div><button class="expand" aria-label="Expand screen"></button></div>
<div class="screen"></div></div>
<div class="switcher"></div>
</div>
<div class="demo" hidden><div class="bar">${title}<small>DEMO</small></div><div>${sprite(i)}<output aria-live="polite"></output><form>${i === 2 ? '<input aria-label="Message" maxlength="60" required placeholder="Try a message">' : ""}<button>${action}</button></form></div></div>`;
  mountGallery(i, projects);
  let n = 0,
    log = i === 1 ? ["topic → orders"] : ["Naman → Welcome to the workspace!"];
  const output = $(".demo output"),
    form = $(".demo form");
  output.textContent = states?.[0] || log[0];
  form.onsubmit = (e) => {
    e.preventDefault();
    n++;
    if (states) {
      output.textContent = states[n % states.length];
      form.querySelector("button").textContent =
        states.length === 2 && n % 2
          ? i === 3
            ? "Unpublish"
            : "Cancel request"
          : action;
    } else {
      const input = form.querySelector("input");
      if (input && !input.value.trim()) return;
      log.push(
        i === 1
          ? "order-" +
              n +
              " → partition " +
              ((n - 1) % 2) +
              " • offset " +
              Math.floor((n - 1) / 2)
          : "You → " + input.value.trim(),
      );
      form.reset();
      output.textContent = log.slice(-4).join("\n");
    }
  };
}
projects.forEach(([name], i) => {
  let b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => show(i);
  $("#tabs").append(b);
});
show(0);
for (const [label, list] of Object.entries({
  "Frontend & CMS":
    "React Next.js Angular TypeScript Redux Zustand Sanity AEM-Forms",
  "Backend & data":
    "Node.js Express Socket.IO Kafka Redis PostgreSQL MongoDB MySQL",
  "AI & security": "OpenAI Gemini SSE OAuth-2.0 JWT RBAC",
  "Cloud & testing":
    "AWS-ECS EC2 S3 Docker GitHub-Actions Jest React-Testing-Library",
}))
  $("#stack").innerHTML +=
    "<div><h3>" + label + "</h3>" + tags(list) + "</div>";
