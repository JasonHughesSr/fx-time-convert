const B = typeof browser !== "undefined" ? browser : chrome;

// new global edit guard
let isEditingLabel = false;

// Global variable to track custom timestamp
let customTimestamp = null;

// new guards / caches
let initialRenderComplete = false;
const tzTimeElements = new Map(); // tzId -> element that holds the time-text for fast updates
let localTimeElement = null;
let customTimeElement = null;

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

/* -- New: label storage helpers -- */
async function getLabels() {
  try {
    if (B.storage && B.storage.sync) {
      try {
        const res = await B.storage.sync.get('tzLabels');
        if (res && res.tzLabels) return res.tzLabels;
      } catch (e) {
        console.warn('tzLabels read from sync failed:', e);
      }
    }
    const resLocal = await B.storage.local.get('tzLabels');
    return (resLocal && resLocal.tzLabels) || {};
  } catch (e) {
    console.error('Failed to read tzLabels:', e);
    return {};
  }
}

async function saveLabels(labels) {
  try {
    if (B.storage && B.storage.sync) {
      try {
        await B.storage.sync.set({ tzLabels: labels });
        console.log('Saved tzLabels to sync');
        return;
      } catch (e) {
        console.warn('Saving tzLabels to sync failed, falling back to local:', e);
      }
    }
    await B.storage.local.set({ tzLabels: labels });
    console.log('Saved tzLabels to local');
  } catch (e) {
    console.error('Failed to save tzLabels:', e);
  }
}
/* -- end label helpers -- */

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

/* -- New helper: format a timestamp for a specific timezone (ISO-like + offset + tz id) -- */
function pad(n) { return String(n).padStart(2, '0'); }

function formatTimestampForTimezone(timestampISO, tz) {
  try {
    const d = new Date(timestampISO);
    // Produce the wall-time components for the timezone and return ISO-like string without offset/tz id
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const parts = fmt.formatToParts(d);
    const part = (type) => (parts.find(p => p.type === type) || {}).value || '00';

    const year = part('year'), month = part('month'), day = part('day');
    const hour = part('hour'), minute = part('minute'), second = part('second');

    // Return ISO-like wall time WITHOUT offset or timezone id
    return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
  } catch (e) {
    console.error('formatTimestampForTimezone error:', e);
    // Fallback: use the ISO string trimmed to seconds
    return (new Date(timestampISO)).toISOString().slice(0,19);
  }
}
/* -- end helper -- */

/* -- Updated copy function to use timezone-aware format -- */
async function copyTimestampToClipboard(event) {
  try {
    // Resolve the element that actually contains the data attributes
    let el = event.currentTarget || event.target;
    if (el && typeof el.closest === 'function') {
      el = el.closest('[data-timezone][data-timestamp]') || el;
    }

    const timezone = el && el.getAttribute ? el.getAttribute('data-timezone') : null;
    const timestamp = el && el.getAttribute ? el.getAttribute('data-timestamp') : null;

    if (!timestamp) {
      console.error('No timestamp found to copy (element missing data-timestamp)');
      return;
    }

    // Format the displayed timestamp in the row's timezone (fallback to local tz)
    const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const textToCopy = formatTimestampForTimezone(timestamp, tz);

    // Try navigator.clipboard first (modern), then fallback to execCommand copy.
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(textToCopy);
    } else {
      const ta = document.createElement('textarea');
      ta.value = textToCopy;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (!ok) throw new Error('execCommand copy failed');
    }

    // show user feedback
    showCopyFeedback(el);
    console.log('Copied timestamp to clipboard:', textToCopy, 'for timezone:', tz);
  } catch (e) {
    console.error('Error copying to clipboard:', e);
    showCopyFeedback(event.currentTarget || event.target, true);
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

// add a cache for timezones so tick() doesn't read storage every second
let cachedTimezones = null;

// Replace existing getTimezones implementation with a cache-aware one
async function getTimezones() {
  // return cached copy if available
  if (Array.isArray(cachedTimezones) && cachedTimezones.length) {
    return cachedTimezones;
  }

  try {
    console.log("Attempting to get timezones from storage...");
    const result = await storageGet({
      timezones: ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"]
    });
    cachedTimezones = Array.isArray(result.timezones) ? result.timezones : [];
    console.log("Retrieved timezones from storage:", result);
    // ensure at least defaults
    if (!cachedTimezones || !cachedTimezones.length) {
      cachedTimezones = ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"];
    }
    return cachedTimezones;
  } catch (e) {
    console.error("Error getting timezones from storage:", e);
    cachedTimezones = ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"];
    return cachedTimezones;
  }
}

// Listen for storage changes and update cache + UI
if (B.storage && B.storage.onChanged && typeof B.storage.onChanged.addListener === 'function') {
  B.storage.onChanged.addListener((changes, areaName) => {
    // if timezones changed, update cache and force a re-build
    if (changes.timezones) {
      cachedTimezones = Array.isArray(changes.timezones.newValue) ? changes.timezones.newValue : [];
      console.log('Storage change: timezones updated, refreshing UI', cachedTimezones);
      // force full rebuild on next tick
      initialRenderComplete = false;
      tick().catch(console.error);
    }
    // if labels changed, refresh labels too
    if (changes.tzLabels) {
      console.log('Storage change: tzLabels updated, refreshing UI');
      initialRenderComplete = false;
      tick().catch(console.error);
    }
    // darkMode toggle can be handled too
    if (changes.darkMode) {
      loadDarkMode().catch(console.error);
    }
  });
}

// Ensure we prime the cache once when popup opens
document.addEventListener('DOMContentLoaded', function() {
  console.log("DOM loaded, initializing popup...");
  configureLayoutForPlatform();
  loadDarkMode();
  // prime timezones cache (no need to await here, startTickScheduler will run tick immediately if visible)
  getTimezones().catch(err => console.warn('Failed to prime timezones cache:', err));
  startTickScheduler();

  // initialize UI event handlers
  initializeUIHandlers();
});

// scheduler: run tick immediately when visible and then periodically while visible
let tickTimer = null;
function startTickScheduler() {
  // clear any existing timer
  if (tickTimer) {
    clearInterval(tickTimer);
    tickTimer = null;
  }

  // helper that waits for tick() to be defined, then schedules
  const begin = () => {
    if (typeof tick !== 'function') {
      console.debug('tick not ready yet, retrying startTickScheduler in 200ms');
      setTimeout(begin, 200);
      return;
    }

    // run one immediate tick if visible
    if (document.visibilityState === 'visible' && !customTimestamp && !isEditingLabel) {
      tick().catch(console.error);
    }

    // schedule periodic ticks while visible
    tickTimer = setInterval(() => {
      if (typeof tick === 'function' && document.visibilityState === 'visible' && !customTimestamp && !isEditingLabel) {
        tick().catch(err => console.error('tick error:', err));
      }
    }, 1000);
  };

  begin();
}

// pause scheduler when popup hidden to avoid unnecessary work
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    startTickScheduler();
  } else if (tickTimer) {
    clearInterval(tickTimer);
    tickTimer = null;
  }
});

/* -- Inserted: render/updateTimeTexts/tick -- */
async function render(times, localTime) {
  const ul = document.getElementById("tz-list");
  if (!ul) {
    console.error("Could not find tz-list element!");
    return;
  }

  // If already rendered, just update the text nodes and return
  if (initialRenderComplete) {
    if (!isEditingLabel && document.visibilityState === 'visible') {
      updateTimeTexts(times, localTime);
    }
    return;
  }

  // First-time DOM build
  ul.innerHTML = "";
  tzTimeElements.clear();
  localTimeElement = null;
  customTimeElement = null;

  const referenceTime = customTimestamp || localTime;

  // Build local/custom time entry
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
    try {
      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      timeText.textContent = formatDateTime(customTimestamp, userTimeZone);
    } catch (e) {
      timeText.textContent = customTimestamp.toLocaleString();
    }

    const copyIcon = document.createElement("span");
    copyIcon.className = "copy-icon";
    copyIcon.innerHTML = "📋";

    timeWrapper.appendChild(timeText);
    timeWrapper.appendChild(copyIcon);
    customTimeSpan.appendChild(timeWrapper);

    customLi.append(customLabel, customTimeSpan);
    ul.appendChild(customLi);

    customTimeElement = timeText;
  } else {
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
    try {
      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      timeText.textContent = formatDateTime(localTime, userTimeZone);
    } catch (e) {
      timeText.textContent = localTime.toLocaleString();
    }

    const copyIcon = document.createElement("span");
    copyIcon.className = "copy-icon";
    copyIcon.innerHTML = "📋";

    timeWrapper.appendChild(timeText);
    timeWrapper.appendChild(copyIcon);
    localTimeSpan.appendChild(timeWrapper);

    localLi.append(localLabel, localTimeSpan);
    ul.appendChild(localLi);

    localTimeElement = timeText;
  }

  // Load any saved custom labels
  const labels = await getLabels();

  // Add configured time zones (build rows once and save references)
  if (times && times.length > 0) {
    times.forEach(({ tz, now }) => {
      const li = document.createElement("li");
      li.className = "tz-row";

      const label = document.createElement("span");
      label.className = "tz-label";
      const friendlyName = getTimeZoneName(tz);
      label.textContent = (labels && labels[tz]) ? labels[tz] : (friendlyName !== tz ? friendlyName : tz.replace('_', ' '));
      label.title = "Double-click to edit display name";
      label.addEventListener('dblclick', (ev) => startEditLabel(ev, li, tz));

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

      // cache element for fast updates
      tzTimeElements.set(tz, timeText);
    });
  } else {
    const noTzLi = document.createElement("li");
    noTzLi.textContent = "No time zones configured. Click 'Edit time zones' to add some.";
    noTzLi.style.fontStyle = "italic";
    noTzLi.style.color = "#666";
    ul.appendChild(noTzLi);
  }

  // Add click handlers once for copy elements
  document.querySelectorAll('.clickable-time').forEach(timeElement => {
    timeElement.addEventListener('click', copyTimestampToClipboard);
  });

  initialRenderComplete = true;
}

function updateTimeTexts(times, localTime) {
  const referenceTime = customTimestamp || localTime;

  // update local/custom time
  if (customTimestamp && customTimeElement) {
    try {
      customTimeElement.textContent = formatDateTime(customTimestamp, Intl.DateTimeFormat().resolvedOptions().timeZone);
    } catch (e) {
      customTimeElement.textContent = customTimestamp.toLocaleString();
    }
  } else if (localTimeElement) {
    try {
      localTimeElement.textContent = formatDateTime(localTime, Intl.DateTimeFormat().resolvedOptions().timeZone);
    } catch (e) {
      localTimeElement.textContent = localTime.toLocaleString();
    }
  }

  // update each configured timezone's time text quickly
  if (times && times.length > 0) {
    times.forEach(({ tz, now }) => {
      const el = tzTimeElements.get(tz);
      if (el) {
        el.textContent = formatTimeConditional(now, tz, referenceTime);
        const parentClickable = el.closest('.clickable-time');
        if (parentClickable) parentClickable.setAttribute('data-timestamp', now.toISOString());
      }
    });
  }
}

async function tick() {
  try {
    if (isEditingLabel) return; // don't update while editing
    const tzs = await getTimezones();
    const now = customTimestamp || new Date();
    const times = tzs.map(tz => ({ tz, now }));
    await render(times, now); // first call builds DOM, subsequent calls update text only
  } catch (e) {
    console.error("Error in tick function:", e);
  }
}

/* -- New: inline edit handling for labels -- */
function startEditLabel(event, rowEl, tzId) {
  event.stopPropagation();
  // Prevent multiple editors
  if (rowEl.querySelector('.edit-label-input')) return;

  isEditingLabel = true;

  const labelEl = rowEl.querySelector('.tz-label');
  const initial = labelEl ? labelEl.textContent : tzId;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'edit-label-input';
  input.value = initial;
  input.setAttribute('aria-label', 'Edit timezone display name');

  // insert input before label and hide label
  rowEl.insertBefore(input, labelEl);
  labelEl.style.display = 'none';
  input.focus();
  input.select();

  const finish = async () => {
    const newVal = input.value.trim();
    const labels = await getLabels();
    if (newVal) {
      labels[tzId] = newVal;
    } else {
      delete labels[tzId];
    }
    await saveLabels(labels);
    labelEl.textContent = labels[tzId] || getTimeZoneName(tzId) || tzId.replace('_', ' ');
    cleanup();
  };

  const cancel = () => {
    cleanup();
  };

  function cleanup() {
    input.removeEventListener('blur', finish);
    input.removeEventListener('keydown', onKey);
    input.remove();
    labelEl.style.display = '';
    // clear editing guard so tick() can resume
    isEditingLabel = false;
  }

  function onKey(e) {
    if (e.key === 'Enter') {
      finish();
    } else if (e.key === 'Escape') {
      cancel();
    }
  }

  input.addEventListener('blur', finish);
  input.addEventListener('keydown', onKey);
}
/* -- end edit handling -- */

function initializeUIHandlers() {
  const dmToggle = document.getElementById('dark-mode-toggle');
  if (dmToggle) dmToggle.addEventListener('click', toggleDarkMode);

  const tsBtn = document.getElementById('timestamp-btn');
  const modal = document.getElementById('timestamp-modal');
  const datetimeInput = document.getElementById('datetime-input');
  const closeBtn = document.getElementById('close-modal');
  const applyBtn = document.getElementById('apply-timestamp');
  const resetBtn = document.getElementById('reset-timestamp');
  const openOptionsLink = document.getElementById('open-options');
  const donateBtn = document.getElementById('donate-btn');

  // show modal
  if (tsBtn && modal) {
    tsBtn.addEventListener('click', () => {
      modal.style.display = 'flex';
      if (datetimeInput) {
        // prefill with now in datetime-local format
        const now = new Date();
        // yyyy-MM-ddTHH:mm
        const iso = now.toISOString();
        datetimeInput.value = iso.slice(0,16);
      }
    });
  }

  // close handlers
  if (closeBtn && modal) closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.style.display = 'none';
    });
    // Escape closes modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.style.display === 'flex') modal.style.display = 'none';
    });
  }

  // apply timestamp
  if (applyBtn && datetimeInput) {
    applyBtn.addEventListener('click', () => {
      const v = datetimeInput.value;
      if (!v) {
        alert('Please select a date and time.');
        return;
      }
      const d = new Date(v);
      if (Number.isNaN(d.getTime())) {
        alert('Invalid date/time selected.');
        return;
      }
      customTimestamp = d;
      initialRenderComplete = false; // force rebuild so converter shows selected time
      modal.style.display = 'none';
      tick().catch(console.error);
    });
  }

  // reset to now
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      customTimestamp = null;
      initialRenderComplete = false;
      modal.style.display = 'none';
      tick().catch(console.error);
    });
  }

  // open options page
  if (openOptionsLink) {
    openOptionsLink.addEventListener('click', (e) => {
      e.preventDefault();
      try {
        if (B.runtime && typeof B.runtime.openOptionsPage === 'function') {
          B.runtime.openOptionsPage();
        } else {
          // fallback: open the options page URL in a new tab
          const url = B.runtime && B.runtime.getURL ? B.runtime.getURL('options/options.html') : 'options/options.html';
          window.open(url, '_blank');
        }
      } catch (err) {
        console.error('Failed to open options page:', err);
      }
    });
  }

  // donate button
  if (donateBtn) {
    donateBtn.addEventListener('click', () => {
      window.open('https://www.buymeacoffee.com/JasonHughesSr', '_blank');
    });
  }
}