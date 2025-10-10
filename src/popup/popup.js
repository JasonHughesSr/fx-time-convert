const B = typeof browser !== "undefined" ? browser : chrome;

// Global variable to track custom timestamp
let customTimestamp = null;

async function storageGet(defaults) {
  if (B.storage && B.storage.sync) {
    try {
      return await B.storage.sync.get(defaults);
    } catch (error) {
      console.warn("Sync storage unavailable, falling back to local storage", error);
    }
  }

  return B.storage.local.get(defaults);
}

async function storageSet(values) {
  if (B.storage && B.storage.sync) {
    try {
      await B.storage.sync.set(values);
      return;
    } catch (error) {
      console.warn("Sync storage unavailable, falling back to local storage", error);
    }
  }

  await B.storage.local.set(values);
}

async function configureLayoutForPlatform() {
  try {
    const platformInfo = await B.runtime.getPlatformInfo();
    if (platformInfo && platformInfo.os === "android") {
      document.body.classList.add("android-layout");
    }
  } catch (error) {
    console.warn("Unable to determine platform information", error);
  }
}

// Dark mode functionality
async function loadDarkMode() {
  try {
    const result = await storageGet({ darkMode: false });
    const isDarkMode = result.darkMode;

    if (isDarkMode) {
      document.body.classList.add('dark-mode');
      document.getElementById('dark-mode-toggle').textContent = '☀️';
    } else {
      document.body.classList.remove('dark-mode');
      document.getElementById('dark-mode-toggle').textContent = '🌙';
    }
    
    console.log('Dark mode loaded:', isDarkMode);
  } catch (e) {
    console.error('Error loading dark mode setting:', e);
  }
}

async function toggleDarkMode() {
  try {
    const isDarkMode = document.body.classList.contains('dark-mode');
    const newDarkMode = !isDarkMode;
    
    // Update UI
    if (newDarkMode) {
      document.body.classList.add('dark-mode');
      document.getElementById('dark-mode-toggle').textContent = '☀️';
    } else {
      document.body.classList.remove('dark-mode');
      document.getElementById('dark-mode-toggle').textContent = '🌙';
    }
    
    // Save to storage
    await storageSet({ darkMode: newDarkMode });
    console.log('Dark mode toggled to:', newDarkMode);
  } catch (e) {
    console.error('Error toggling dark mode:', e);
  }
}

// Clipboard functionality
async function copyTimestampToClipboard(event) {
  try {
    const timeElement = event.target;
    const timezone = timeElement.getAttribute('data-timezone');
    const timestamp = timeElement.getAttribute('data-timestamp');
    
    if (!timestamp || !timezone) {
      console.error('No timestamp or timezone data found');
      return;
    }
    
    // Create a date object from the ISO timestamp
    const date = new Date(timestamp);
    
    // Simple approach: Use Intl.DateTimeFormat to get properly formatted datetime
    const formatter = new Intl.DateTimeFormat('sv-SE', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'longOffset'
    });
    
    const formatted = formatter.format(date);
    console.log('Formatted time:', formatted);
    
    // Extract the offset from the formatted string
    const parts = formatted.split(' ');
    const datePart = parts[0]; // YYYY-MM-DD
    const timePart = parts[1]; // HH:mm:ss
    const offsetPart = parts[2] || '+00:00'; // +HH:mm or GMT offset
    
    // Convert GMT offset format to ISO format if needed
    let isoOffset = offsetPart;
    if (offsetPart.startsWith('GMT')) {
      if (offsetPart === 'GMT') {
        isoOffset = '+00:00';
      } else {
        // Extract +/-HH:MM from GMT+HH:MM
        isoOffset = offsetPart.replace('GMT', '');
        if (!isoOffset.includes(':')) {
          // Convert +HHMM to +HH:MM if needed
          if (isoOffset.length === 3) { // +HH
            isoOffset += ':00';
          } else if (isoOffset.length === 5) { // +HHMM
            isoOffset = isoOffset.slice(0, 3) + ':' + isoOffset.slice(3);
          }
        }
      }
    }
    
    // Build ISO 8601 string: YYYY-MM-DDTHH:mm:ss+HH:mm
    const isoString = `${datePart}T${timePart}${isoOffset}`;
    
    // Copy the ISO 8601 timestamp with UTC offset
    await navigator.clipboard.writeText(isoString);
    
    // Show feedback
    showCopyFeedback(timeElement);
    console.log('ISO timestamp with offset copied to clipboard:', isoString);
    
  } catch (e) {
    console.error('Error copying to clipboard:', e);
    // Fallback to simple UTC ISO string
    try {
      const date = new Date(timestamp);
      await navigator.clipboard.writeText(date.toISOString());
      showCopyFeedback(event.target);
      console.log('Fallback: copied UTC ISO string:', date.toISOString());
    } catch (fallbackError) {
      console.error('Fallback also failed:', fallbackError);
      showCopyFeedback(event.target, true);
    }
  }
}

function showCopyFeedback(element, isError = false) {
  // Find the time text element within the clicked element
  const timeTextElement = element.querySelector('.time-text') || element;
  const copyIconElement = element.querySelector('.copy-icon');
  
  // Store original content
  const originalText = timeTextElement.textContent;
  const originalTitle = element.title;
  
  // Show feedback
  timeTextElement.textContent = isError ? '❌ Error' : '✓ Copied!';
  element.title = isError ? 'Copy failed' : 'Copied to clipboard';
  timeTextElement.style.color = isError ? '#dc3545' : '#28a745';
  
  // Hide copy icon during feedback
  if (copyIconElement) {
    copyIconElement.style.display = 'none';
  }
  
  // Restore original content after 1.5 seconds
  setTimeout(() => {
    timeTextElement.textContent = originalText;
    element.title = originalTitle;
    timeTextElement.style.color = '';
    
    // Show copy icon again
    if (copyIconElement) {
      copyIconElement.style.display = '';
    }
  }, 1500);
}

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

function formatTimeConditional(d, timeZone, referenceDate) {
  try {
    // Get the date in the target timezone
    const targetDate = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(d);
    
    // Get the reference date in the same format
    const refDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(referenceDate);
    
    // If dates are the same, show only time
    if (targetDate === refDate) {
      return new Intl.DateTimeFormat(undefined, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone
      }).format(d);
    } else {
      // If dates are different, show full date and time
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
    }
  } catch (e) {
    console.error("Error formatting conditional time:", e, "TimeZone:", timeZone);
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
    const result = await storageGet({
      timezones: ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"]
    });
    console.log("Retrieved timezones from storage:", result);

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
  
  const referenceTime = customTimestamp || localTime;
  
  // Add custom time indicator if using custom timestamp
  if (customTimestamp) {
    const customLi = document.createElement("li");
    customLi.className = "custom-time";
    const customLabel = document.createElement("span");
    customLabel.textContent = "Selected Time";
    const customTimeSpan = document.createElement("span");
    customTimeSpan.className = "time clickable-time";
    customTimeSpan.setAttribute('data-timezone', Intl.DateTimeFormat().resolvedOptions().timeZone);
    customTimeSpan.setAttribute('data-timestamp', customTimestamp.toISOString());
    customTimeSpan.title = "Click to copy timestamp";
    
    const timeWrapper = document.createElement("span");
    timeWrapper.className = "time-wrapper";
    
    const timeText = document.createElement("span");
    timeText.className = "time-text";
    
    const copyIcon = document.createElement("span");
    copyIcon.className = "copy-icon";
    copyIcon.innerHTML = "📋";
    
    try {
      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      timeText.textContent = formatDateTime(customTimestamp, userTimeZone);
    } catch (e) {
      console.error("Error formatting custom time:", e);
      timeText.textContent = customTimestamp.toLocaleString();
    }
    
    timeWrapper.appendChild(timeText);
    timeWrapper.appendChild(copyIcon);
    customTimeSpan.appendChild(timeWrapper);
    
    customLi.append(customLabel, customTimeSpan);
    ul.appendChild(customLi);
  } else {
    // Add local time at the top (only when not using custom timestamp)
    const localLi = document.createElement("li");
    localLi.className = "local-time";
    const localLabel = document.createElement("span");
    localLabel.textContent = "Your Local Time";
    const localTimeSpan = document.createElement("span");
    localTimeSpan.className = "time clickable-time";
    localTimeSpan.setAttribute('data-timezone', Intl.DateTimeFormat().resolvedOptions().timeZone);
    localTimeSpan.setAttribute('data-timestamp', localTime.toISOString());
    localTimeSpan.title = "Click to copy timestamp";
    
    const timeWrapper = document.createElement("span");
    timeWrapper.className = "time-wrapper";
    
    const timeText = document.createElement("span");
    timeText.className = "time-text";
    
    const copyIcon = document.createElement("span");
    copyIcon.className = "copy-icon";
    copyIcon.innerHTML = "📋";
    
    try {
      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      console.log("User timezone:", userTimeZone);
      timeText.textContent = formatDateTime(localTime, userTimeZone);
    } catch (e) {
      console.error("Error formatting local time:", e);
      timeText.textContent = localTime.toLocaleString();
    }
    
    timeWrapper.appendChild(timeText);
    timeWrapper.appendChild(copyIcon);
    localTimeSpan.appendChild(timeWrapper);
    
    localLi.append(localLabel, localTimeSpan);
    ul.appendChild(localLi);
  }
  
  // Add configured time zones
  if (times && times.length > 0) {
    times.forEach(({ tz, now }) => {
      console.log("Processing timezone:", tz);
      const li = document.createElement("li");
      const label = document.createElement("span");
      const friendlyName = getTimeZoneName(tz);
      label.textContent = friendlyName !== tz ? friendlyName : tz.replace('_', ' ');
      const time = document.createElement("span");
      time.className = "time clickable-time";
      time.setAttribute('data-timezone', tz);
      time.setAttribute('data-timestamp', now.toISOString());
      time.title = "Click to copy timestamp";
      
      const timeWrapper = document.createElement("span");
      timeWrapper.className = "time-wrapper";
      
      const timeText = document.createElement("span");
      timeText.className = "time-text";
      timeText.textContent = formatTimeConditional(now, tz, referenceTime);
      
      const copyIcon = document.createElement("span");
      copyIcon.className = "copy-icon";
      copyIcon.innerHTML = "📋";
      
      timeWrapper.appendChild(timeText);
      timeWrapper.appendChild(copyIcon);
      time.appendChild(timeWrapper);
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
  
  // Add click event listeners to all time elements
  document.querySelectorAll('.clickable-time').forEach(timeElement => {
    timeElement.addEventListener('click', copyTimestampToClipboard);
  });
}

async function tick() {
  try {
    console.log("Tick function called");
    const tzs = await getTimezones();
    console.log("Retrieved timezones:", tzs);
    const now = customTimestamp || new Date();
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

// Dark mode toggle
document.getElementById("dark-mode-toggle").addEventListener("click", toggleDarkMode);

// Donation button
document.getElementById("donate-btn").addEventListener("click", () => {
  // Open Buy Me a Coffee page in a new tab
  B.tabs.create({ url: "https://www.buymeacoffee.com/JasonHughesSr" });
});

// Timestamp picker functionality
document.getElementById("timestamp-btn").addEventListener("click", () => {
  const modal = document.getElementById("timestamp-modal");
  const datetimeInput = document.getElementById("datetime-input");
  
  // Set current time as default
  const now = customTimestamp || new Date();
  const localISOTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  datetimeInput.value = localISOTime;
  
  modal.style.display = "flex";
});

document.getElementById("close-modal").addEventListener("click", () => {
  document.getElementById("timestamp-modal").style.display = "none";
});

document.getElementById("apply-timestamp").addEventListener("click", () => {
  const datetimeInput = document.getElementById("datetime-input");
  const selectedDateTime = datetimeInput.value;
  
  if (selectedDateTime) {
    customTimestamp = new Date(selectedDateTime);
    console.log("Custom timestamp set to:", customTimestamp);
    tick(); // Refresh the display
  }
  
  document.getElementById("timestamp-modal").style.display = "none";
});

document.getElementById("reset-timestamp").addEventListener("click", () => {
  customTimestamp = null;
  console.log("Reset to current time");
  tick(); // Refresh the display
  document.getElementById("timestamp-modal").style.display = "none";
});

// Close modal when clicking outside
document.getElementById("timestamp-modal").addEventListener("click", (e) => {
  if (e.target.id === "timestamp-modal") {
    document.getElementById("timestamp-modal").style.display = "none";
  }
});

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  console.log("DOM loaded, initializing popup...");
  configureLayoutForPlatform();
  loadDarkMode(); // Load dark mode setting first
  tick();
  // Only set interval for live updates when not using custom timestamp
  setInterval(() => {
    if (!customTimestamp) {
      tick();
    }
  }, 1000);
});

// Fallback if DOMContentLoaded already fired
if (document.readyState === 'loading') {
  // Document still loading, wait for DOMContentLoaded
} else {
  // Document already loaded
  console.log("Document already loaded, initializing popup...");
  configureLayoutForPlatform();
  loadDarkMode(); // Load dark mode setting first
  tick();
  setInterval(() => {
    if (!customTimestamp) {
      tick();
    }
  }, 1000);
}
