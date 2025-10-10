const B = typeof browser !== "undefined" ? browser : chrome;

const listEl = document.getElementById("list");
const inputEl = document.getElementById("tz-input");
const addBtn = document.getElementById("add");

// Auto-save function with fallback
async function saveTimezones() {
  try {
    const timezones = readList();
    console.log("Auto-saving timezones:", timezones);
    
    // Try sync storage first, fallback to local storage
    try {
      await B.storage.sync.set({ timezones });
      console.log("Timezones saved to sync storage successfully");
    } catch (syncError) {
      console.warn("Sync storage failed, trying local storage:", syncError);
      await B.storage.local.set({ timezones });
      console.log("Timezones saved to local storage successfully");
    }
    
    // Show brief feedback
    showSaveStatus("Saved ✓", "success");
  } catch (e) {
    console.error("Error auto-saving timezones:", e);
    showSaveStatus("Save failed ✗", "error");
  }
}

function showSaveStatus(message, type) {
  // Create or update status indicator
  let statusEl = document.getElementById("save-status");
  if (!statusEl) {
    statusEl = document.createElement("div");
    statusEl.id = "save-status";
    statusEl.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      z-index: 1000;
      transition: opacity 0.3s ease;
    `;
    document.body.appendChild(statusEl);
  }
  
  statusEl.textContent = message;
  statusEl.style.backgroundColor = type === "success" ? "#4caf50" : "#f44336";
  statusEl.style.color = "white";
  statusEl.style.opacity = "1";
  
  // Fade out after 2 seconds
  setTimeout(() => {
    statusEl.style.opacity = "0";
  }, 2000);
}

function row(tz) {
  const li = document.createElement("li");
  const drag = document.createElement("span");
  drag.textContent = "⋮⋮";
  drag.title = "Drag to reorder (visual only)";
  drag.style.cursor = "ns-resize";
  const code = document.createElement("code");
  code.textContent = tz;
  const del = document.createElement("button");
  del.textContent = "Remove";
  del.addEventListener("click", async () => {
    li.remove();
    await saveTimezones(); // Auto-save on remove
  });
  li.append(drag, code, del);
  return li;
}

function readList() {
  return [...listEl.querySelectorAll("code")].map(n => n.textContent.trim()).filter(Boolean);
}

async function load() {
  try {
    console.log("Loading timezones from storage...");
    
    // Try sync storage first, fallback to local storage
    let result;
    try {
      result = await B.storage.sync.get({
        timezones: ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"]
      });
      console.log("Loaded from sync storage:", result);
    } catch (syncError) {
      console.warn("Sync storage failed, trying local storage:", syncError);
      result = await B.storage.local.get({
        timezones: ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"]
      });
      console.log("Loaded from local storage:", result);
    }
    
    listEl.innerHTML = "";
    result.timezones.forEach(tz => listEl.appendChild(row(tz)));
    console.log("Rendered", result.timezones.length, "timezones to options page");
  } catch (e) {
    console.error("Error loading timezones:", e);
    // Fallback to defaults
    const defaultTz = ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"];
    listEl.innerHTML = "";
    defaultTz.forEach(tz => listEl.appendChild(row(tz)));
  }
}

addBtn.addEventListener("click", async () => {
  console.log("Add button clicked!");
  const tz = inputEl.value.trim();
  console.log("Timezone from input:", tz);
  
  if (!tz) {
    console.log("No timezone provided, focusing input");
    inputEl.focus();
    return;
  }
  
  // Validate timezone format
  try {
    // Test if the timezone is valid by trying to format a date with it
    new Intl.DateTimeFormat(undefined, { timeZone: tz }).format(new Date());
  } catch (e) {
    alert(`"${tz}" is not a valid timezone identifier. Please use IANA timezone names like "America/New_York" or "Europe/London".`);
    inputEl.focus();
    return;
  }
  
  // Check if timezone already exists
  const existing = readList();
  if (existing.includes(tz)) {
    alert("This timezone is already in your list!");
    inputEl.value = "";
    inputEl.focus();
    return;
  }
  
  // Add the timezone and auto-save
  listEl.appendChild(row(tz));
  inputEl.value = "";
  inputEl.focus();
  
  await saveTimezones(); // Auto-save on add
});

// Allow adding timezone by pressing Enter
inputEl.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addBtn.click();
  }
});

// Initialize the options page
load();
