const B = typeof browser !== "undefined" ? browser : chrome;

function formatTime(d, timeZone) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone
    }).format(d);
  } catch (e) {
    return "Invalid TZ";
  }
}

async function getTimezones() {
  const { timezones } = await B.storage.sync.get({
    timezones: ["UTC", "America/Chicago", "America/Los_Angeles"]
  });
  return timezones;
}

function render(times) {
  const ul = document.getElementById("tz-list");
  ul.innerHTML = "";
  times.forEach(({ tz, now }) => {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = tz;
    const time = document.createElement("span");
    time.className = "time";
    time.textContent = formatTime(now, tz);
    li.append(label, time);
    ul.appendChild(li);
  });
}

async function tick() {
  const tzs = await getTimezones();
  const now = new Date();
  render(tzs.map(tz => ({ tz, now })));
}

document.getElementById("open-options").addEventListener("click", (e) => {
  e.preventDefault();
  B.runtime.openOptionsPage();
});

tick();
setInterval(tick, 1000);
