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
    console.error("Error formatting time:", e, "TimeZone:", timeZone);
    return "Invalid TZ";
  }
}

function formatDateTime(d, timeZone) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone
    }).format(d);
  } catch (e) {
    console.error("Error formatting datetime:", e, "TimeZone:", timeZone);
    return "Invalid TZ";
  }
}

function getTimeZoneName(timeZone) {
  try {
    // Try to get a friendly name for the timezone
    const formatter = new Intl.DateTimeFormat(undefined, { timeZone, timeZoneName: 'long' });
    const parts = formatter.formatToParts(new Date());
    const tzPart = parts.find(part => part.type === 'timeZoneName');
    return tzPart ? tzPart.value : timeZone;
  } catch (e) {
    console.error("Error getting timezone name:", e, "TimeZone:", timeZone);
    return timeZone;
  }
}

async function getTimezones() {
  try {
    console.log("Attempting to get timezones from storage...");
    
    // Try sync storage first, fallback to local storage
    let result;
    try {
      result = await B.storage.sync.get({
        timezones: ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"]
      });
      console.log("Retrieved from sync storage:", result);
    } catch (syncError) {
      console.warn("Sync storage failed, trying local storage:", syncError);
      result = await B.storage.local.get({
        timezones: ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"]
      });
      console.log("Retrieved from local storage:", result);
    }
    
    return result.timezones;
  } catch (e) {
    console.error("Error getting timezones from storage:", e);
    // Fallback to default timezones if storage fails
    return ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"];
  }
}

function render(times, localTime) {
  console.log("Rendering times:", times, "Local time:", localTime);
  const ul = document.getElementById("tz-list");
  
  if (!ul) {
    console.error("Could not find tz-list element!");
    return;
  }
  
  ul.innerHTML = "";
  
  // Add local time at the top
  const localLi = document.createElement("li");
  localLi.className = "local-time";
  const localLabel = document.createElement("span");
  localLabel.textContent = "Your Local Time";
  const localTimeSpan = document.createElement("span");
  localTimeSpan.className = "time";
  
  try {
    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    console.log("User timezone:", userTimeZone);
    localTimeSpan.textContent = formatDateTime(localTime, userTimeZone);
  } catch (e) {
    console.error("Error formatting local time:", e);
    localTimeSpan.textContent = localTime.toLocaleString();
  }
  
  localLi.append(localLabel, localTimeSpan);
  ul.appendChild(localLi);
  
  // Add configured time zones
  if (times && times.length > 0) {
    times.forEach(({ tz, now }) => {
      console.log("Processing timezone:", tz);
      const li = document.createElement("li");
      const label = document.createElement("span");
      const friendlyName = getTimeZoneName(tz);
      label.textContent = friendlyName !== tz ? friendlyName : tz.replace('_', ' ');
      const time = document.createElement("span");
      time.className = "time";
      time.textContent = formatTime(now, tz);
      li.append(label, time);
      ul.appendChild(li);
    });
  } else {
    console.log("No timezones to display");
    const noTzLi = document.createElement("li");
    noTzLi.textContent = "No time zones configured. Click 'Edit time zones' to add some.";
    noTzLi.style.fontStyle = "italic";
    noTzLi.style.color = "#666";
    ul.appendChild(noTzLi);
  }
}

async function tick() {
  try {
    console.log("Tick function called");
    const tzs = await getTimezones();
    console.log("Retrieved timezones:", tzs);
    const now = new Date();
    console.log("Current time:", now);
    render(tzs.map(tz => ({ tz, now })), now);
  } catch (e) {
    console.error("Error in tick function:", e);
    // Try to render with empty data to show error state
    render([], new Date());
  }
}

document.getElementById("open-options").addEventListener("click", (e) => {
  e.preventDefault();
  B.runtime.openOptionsPage();
});

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  console.log("DOM loaded, initializing popup...");
  tick();
  setInterval(tick, 1000);
});

// Fallback if DOMContentLoaded already fired
if (document.readyState === 'loading') {
  // Document still loading, wait for DOMContentLoaded
} else {
  // Document already loaded
  console.log("Document already loaded, initializing popup...");
  tick();
  setInterval(tick, 1000);
}
