import snapshot from "./activity-snapshot.json";

const grid = document.querySelector("#days");
const scroller = grid.parentElement;
const status = document.querySelector("#sync");
const detail = document.querySelector("#day-detail");
const picker = document.querySelector("#activity-year");
const key = "Naman09back:calendar:v2";
const today = () =>
  new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const thisYear = () => Number(today().slice(0, 4));
let calendars = {},
  checked = false;
function updateYears() {
  const previous = picker.value;
  const year = thisYear();
  const values = [year, year - 1].filter((y) => calendars[y]);
  picker.replaceChildren(
    ...values.map((y) => new Option(String(y), String(y))),
  );
  if (values.includes(Number(previous))) picker.value = previous;
  picker.hidden = values.length < 2;
}
function showYear() {
  const year = picker.value;
  const days = calendars[year].filter((d) => d.date <= today());
  if (!days.length) return;
  draw(days);
  document.querySelector(".activity-head a").href =
    "https://github.com/Naman09back?from=" +
    year +
    "-01-01&to=" +
    year +
    "-12-31";
  if (!checked) status.textContent = "Saved calendar";
}
picker.addEventListener("change", showYear);
const minute = 60000;
const dayMs = 86400000;
const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});
let current,
  lastCheck = 0,
  pending = false;
function validate(days, year) {
  if (
    !Array.isArray(days) ||
    !days.length ||
    days[0]?.date !== year + "-01-01" ||
    days.length > 366 ||
    days.at(-1)?.date > year + "-12-31" ||
    days.at(-1)?.date < (year === thisYear() ? today() : year + "-12-31")
  )
    return false;
  return days.every(
    ({ date, count, level }, i) =>
      /^\d{4}-\d\d-\d\d$/.test(date) &&
      Date.parse(date) === Date.parse(days[0].date) + i * dayMs &&
      Number.isSafeInteger(count) &&
      count >= 0 &&
      Number.isInteger(level) &&
      level >= 0 &&
      level <= 4,
  );
}
function backup() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (
      data &&
      validate(data[thisYear()], thisYear()) &&
      validate(data[thisYear() - 1], thisYear() - 1)
    )
      return data;
  } catch {}
  const days = [];
  for (
    let t = Date.parse(snapshot.first);
    t <= Date.parse(snapshot.last);
    t += dayMs
  ) {
    const date = new Date(t).toISOString().slice(0, 10);
    days.push(
      snapshot.active.find((d) => d.date === date) || {
        date,
        count: 0,
        level: 0,
      },
    );
  }
  return { [snapshot.first.slice(0, 4)]: days };
}
function select(cell) {
  if (!cell?.matches("button")) return;
  const previous = grid.querySelector('[tabindex="0"]');
  if (previous) previous.tabIndex = -1;
  cell.tabIndex = 0;
  detail.textContent = cell.getAttribute("aria-label");
}
function draw(days) {
  if (JSON.stringify(current) === JSON.stringify(days)) return;
  const focused = grid.contains(document.activeElement);
  const old = grid.querySelector('[tabindex="0"]')?.dataset.date;
  const pinned =
    scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 2;
  current = days;
  const total = days.reduce((sum, d) => sum + d.count, 0);
  document.querySelector("#total").textContent =
    total.toLocaleString() +
    " contribution" +
    (total === 1 ? "" : "s") +
    " in " +
    days[0].date.slice(0, 4);
  const offset = new Date(days[0].date).getUTCDay();
  const columns = Math.ceil((days.length + offset) / 7);
  grid.style.setProperty("--columns", columns);
  const fragment = document.createDocumentFragment();
  let selected;
  days.forEach(({ date, count, level }, i) => {
    const week = Math.floor((offset + i) / 7) + 1;
    if (date.endsWith("-01") && (week <= columns - 1 || week === 1)) {
      const label = document.createElement("div");
      label.textContent = month.format(Date.parse(date));
      label.style.gridArea = "1 / " + week;
      fragment.append(label);
    }
    const cell = document.createElement("button");
    cell.style.gridArea = ((offset + i) % 7) + 2 + " / " + week;
    cell.dataset.level = level;
    cell.dataset.date = date;
    cell.tabIndex = -1;
    cell.setAttribute(
      "aria-label",
      count +
        " contribution" +
        (count === 1 ? "" : "s") +
        " on " +
        dateFormat.format(Date.parse(date)),
    );
    if (date === old) selected = cell;
    fragment.append(cell);
  });
  grid.replaceChildren(fragment);
  select(selected || grid.lastElementChild);
  if (pinned) scroller.scrollLeft = scroller.scrollWidth;
  if (focused)
    grid.querySelector('[tabindex="0"]').focus({ preventScroll: true });
}
grid.addEventListener("pointerover", (e) => {
  if (e.pointerType === "mouse") select(e.target);
});
grid.addEventListener("focusin", (e) => select(e.target));
grid.addEventListener("click", (e) => select(e.target));
grid.addEventListener("keydown", (e) => {
  const delta = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[
    e.key
  ];
  if (!delta) return;
  e.preventDefault();
  const cells = grid.querySelectorAll("button");
  cells[Array.from(cells).indexOf(e.target) + delta]?.focus();
});
let previousWidth = scroller.clientWidth;
new ResizeObserver(() => {
  if (
    scroller.scrollLeft + previousWidth >= scroller.scrollWidth - 2 ||
    previousWidth > scroller.clientWidth
  )
    scroller.scrollLeft = scroller.scrollWidth;
  previousWidth = scroller.clientWidth;
}).observe(scroller);

async function refresh() {
  if (pending || document.hidden) return;
  pending = true;
  lastCheck = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const year = thisYear();
    const response = await fetch(
      `https://github-contributions-api.jogruber.de/v4/Naman09back?y=${year}&y=${year - 1}`,
      {
        signal: controller.signal,
        cache: "no-store",
        referrerPolicy: "no-referrer",
      },
    );
    if (!response.ok) throw Error();
    const { contributions, total } = await response.json();
    const next = {};
    for (const y of [year, year - 1]) {
      const days = contributions
        .filter((d) => d.date.startsWith(y + "-"))
        .sort((a, b) => a.date.localeCompare(b.date));
      if (
        !validate(days, y) ||
        days.reduce((sum, d) => sum + d.count, 0) !== total[y]
      )
        throw Error();
      next[y] = days;
    }
    calendars = next;
    checked = true;
    updateYears();
    showYear();
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
    status.textContent =
      "Checked " +
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    checked = false;
    status.textContent = "Saved calendar";
  } finally {
    clearTimeout(timeout);
    pending = false;
  }
}
calendars = backup();
updateYears();
showYear();
refresh();
setInterval(refresh, 15 * minute);
document.addEventListener("visibilitychange", () => {
  if (Date.now() - lastCheck >= 15 * minute) refresh();
});
window.addEventListener("online", refresh);
