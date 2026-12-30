import {
  createElement,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide";
import "./gallery.css";

const shots = [
  [0, "landing.jpg", "Clinic home"],
  [0, "anicare.jpg", "Clinic dashboard"],
  [1, "safka.jpg", "Broker dashboard · sample data"],
  [2, "chat.png", "Team workspace"],
  [3, "kodrise.png", "Homepage"],
  [4, "home.png", "Employee home"],
  [4, "leave.png", "Leave balance"],
  [4, "calendar.png", "Holiday calendar"],
];
const dialog = document.querySelector("#gallery");
const viewer = dialog.querySelector(".viewer");
const photo = viewer.querySelector("img");
const zoom = dialog.querySelector(".zoom");
const caption = dialog.querySelector(".caption");
let index = 0,
  names;
const path = (file) => "./screens/" + file;
for (const [selector, icon] of [
  [".previous", ChevronLeft],
  [".next", ChevronRight],
  [".dismiss", X],
]) {
  dialog.querySelector(selector).append(createElement(icon));
}
function magnify(active) {
  viewer.classList.toggle("magnified", active);
  zoom.replaceChildren(createElement(active ? ZoomOut : ZoomIn));
  zoom.setAttribute("aria-label", active ? "Zoom out" : "Zoom in");
  viewer.scrollTo(0, 0);
}
function display(n) {
  index = (n + shots.length) % shots.length;
  const [project, file, title] = shots[index];
  photo.src = path(file);
  photo.alt = names[project] + " — " + title;
  caption.textContent = index + 1 + " / " + shots.length + " · " + photo.alt;
  magnify(false);
}
dialog.querySelector(".previous").onclick = () => display(index - 1);
dialog.querySelector(".next").onclick = () => display(index + 1);
dialog.querySelector(".dismiss").onclick = () => dialog.close();
dialog.addEventListener("keydown", (e) => {
  if (viewer.classList.contains("magnified")) return;
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    display(index + (e.key === "ArrowLeft" ? -1 : 1));
  }
});
zoom.onclick = () => magnify(!viewer.classList.contains("magnified"));
photo.onclick = (e) => {
  const rect = photo.getBoundingClientRect();
  const dx = (e.clientX - rect.left) / rect.width,
    dy = (e.clientY - rect.top) / rect.height;
  zoom.click();
  if (viewer.classList.contains("magnified")) {
    viewer.scrollLeft = photo.offsetWidth * dx - viewer.clientWidth / 2;
    viewer.scrollTop = photo.offsetHeight * dy - viewer.clientHeight / 2;
  }
};
let start;
viewer.ontouchstart = (e) => {
  start = e.touches.length === 1 ? e.touches[0] : null;
};
viewer.ontouchend = (e) => {
  if (!start || viewer.classList.contains("magnified")) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5)
    display(index + (dx < 0 ? 1 : -1));
};
export function mountGallery(i, projects) {
  names = projects.map((p) => p[0]);
  const pane = document.querySelector(".preview"),
    demo = document.querySelector(".demo");
  const toggle = document.querySelector(".try-demo");
  toggle.onclick = () => {
    demo.hidden = !demo.hidden;
    pane.hidden = !demo.hidden;
    toggle.setAttribute("aria-pressed", String(!demo.hidden));
    if (matchMedia("(max-width:760px)").matches)
      (demo.hidden ? pane : demo).scrollIntoView({ block: "nearest" });
    toggle.textContent = demo.hidden ? "Try demo" : "Show screens";
  };
  const first = shots.findIndex(([id]) => id === i);
  const group = shots.filter(([id]) => id === i);
  let current = 0;
  function render() {
    const [, file, title] = group[current];
    const cover = document.createElement("button");
    cover.className = "capture" + (i === 4 ? " handsets" : "");
    cover.setAttribute("aria-label", "Enlarge " + names[i] + " " + title);
    const image = (file, label) =>
      `<img src="${path(file)}" alt="${label}" draggable="false">`;
    cover.innerHTML =
      i === 4
        ? [1, 0, 2]
            .map((j) => {
              const [, src, label] = group[(j + current) % 3];
              return image(src, label);
            })
            .join("")
        : image(file, title);
    cover.onclick = () => {
      display(first + current);
      dialog.showModal();
    };
    const frame = pane.querySelector(".screen");
    frame.replaceChildren(cover);
    pane.querySelector(".title").textContent = title;
    pane
      .querySelectorAll(".switcher button")
      .forEach((b, j) => b.setAttribute("aria-pressed", j === current));
  }
  pane.querySelector(".expand").append(createElement(Maximize2));
  pane.querySelector(".expand").onclick = () =>
    pane.querySelector(".capture").click();
  if (group.length > 1)
    group.forEach(([, file, title], j) => {
      const b = document.createElement("button");
      b.textContent = title;
      b.onclick = () => {
        current = j;
        render();
      };
      pane.querySelector(".switcher").append(b);
    });
  render();
}
