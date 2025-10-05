const B = typeof browser !== "undefined" ? browser : chrome;

const listEl = document.getElementById("list");
const inputEl = document.getElementById("tz-input");
const addBtn = document.getElementById("add");
const saveBtn = document.getElementById("save");

function row(tz) {
  const li = document.createElement("li");
  const drag = document.createElement("span");
  drag.textContent = "⋮⋮";
  drag.title = "Order not persisted by drag in this minimal example";
  drag.style.cursor = "ns-resize";
  const code = document.createElement("code");
  code.textContent = tz;
  const del = document.createElement("button");
  del.textContent = "Remove";
  del.addEventListener("click", () => {
    li.remove();
  });
  li.append(drag, code, del);
  return li;
}

function readList() {
  return [...listEl.querySelectorAll("code")].map(n => n.textContent.trim()).filter(Boolean);
}

async function load() {
  const { timezones } = await B.storage.sync.get({
    timezones: ["UTC", "America/Chicago", "America/Los_Angeles"]
  });
  listEl.innerHTML = "";
  timezones.forEach(tz => listEl.appendChild(row(tz)));
}

addBtn.addEventListener("click", () => {
  const tz = inputEl.value.trim();
  if (!tz) return;
  listEl.appendChild(row(tz));
  inputEl.value = "";
  inputEl.focus();
});

saveBtn.addEventListener("click", async () => {
  const timezones = readList();
  await B.storage.sync.set({ timezones });
  saveBtn.textContent = "Saved";
  setTimeout(() => (saveBtn.textContent = "Save"), 1200);
});

load();
