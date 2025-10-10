const B = typeof browser !== "undefined" ? browser : chrome;

function log(elementId, message, isError = false) {
    const el = document.getElementById(elementId);
    const span = document.createElement('span');
    span.className = isError ? 'error' : 'success';
    span.textContent = new Date().toLocaleTimeString() + ': ' + message;
    el.appendChild(span);
    el.appendChild(document.createTextNode('\n'));
}

function testBrowserAPI() {
    const result = document.getElementById('api-result');
    result.textContent = '';
    
    log('api-result', 'Testing browser API availability...');
    log('api-result', 'typeof browser: ' + typeof browser);
    log('api-result', 'typeof chrome: ' + typeof chrome);
    log('api-result', 'Using: ' + (typeof browser !== "undefined" ? 'browser' : 'chrome'));
    
    if (B && B.storage) {
        log('api-result', 'Storage API available ✓');
    } else {
        log('api-result', 'Storage API NOT available ✗', true);
    }
}

async function testStorage() {
    const result = document.getElementById('storage-result');
    result.textContent = '';

    try {
        log('storage-result', 'Testing storage write...');
        const testData = {
            timezones: ["America/New_York", "Europe/London", "Asia/Tokyo"],
            testTimestamp: Date.now()
        };

        try {
            await B.storage.sync.set(testData);
            log('storage-result', 'Storage write successful (sync) ✓');
        } catch (syncError) {
            log('storage-result', 'Sync storage failed, trying local storage: ' + syncError.message, true);
            await B.storage.local.set(testData);
            log('storage-result', 'Local storage write successful ✓');
        }
        log('storage-result', 'Written: ' + JSON.stringify(testData, null, 2));
    } catch (e) {
        log('storage-result', 'Storage write failed: ' + e.message, true);
        console.error('Storage error:', e);
    }
}

async function testStorageRead() {
    const result = document.getElementById('storage-result');

    try {
        log('storage-result', 'Testing storage read...');
        let data;
        try {
            data = await B.storage.sync.get(['timezones', 'testTimestamp']);
            log('storage-result', 'Sync storage read successful ✓');
        } catch (syncError) {
            log('storage-result', 'Sync storage read failed, trying local storage: ' + syncError.message, true);
            data = await B.storage.local.get(['timezones', 'testTimestamp']);
            log('storage-result', 'Local storage read successful ✓');
        }
        log('storage-result', 'Read: ' + JSON.stringify(data, null, 2));
    } catch (e) {
        log('storage-result', 'Storage read failed: ' + e.message, true);
        console.error('Storage error:', e);
    }
}

async function clearStorage() {
    try {
        try {
            await B.storage.sync.clear();
            log('storage-result', 'Sync storage cleared ✓');
        } catch (syncError) {
            log('storage-result', 'Sync clear failed, trying local storage: ' + syncError.message, true);
            await B.storage.local.clear();
            log('storage-result', 'Local storage cleared ✓');
        }
    } catch (e) {
        log('storage-result', 'Storage clear failed: ' + e.message, true);
    }
}

function testTimezones() {
    const result = document.getElementById('timezone-result');
    result.textContent = '';
    
    const testTz = ["America/Chicago", "Asia/Kolkata", "Europe/London", "Asia/Tokyo"];
    const now = new Date();
    
    log('timezone-result', 'Testing timezone formatting...');
    log('timezone-result', 'Current time: ' + now.toString());
    
    testTz.forEach(tz => {
        try {
            const formatted = new Intl.DateTimeFormat(undefined, {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
                timeZone: tz
            }).format(now);
            
            log('timezone-result', tz + ': ' + formatted + ' ✓');
        } catch (e) {
            log('timezone-result', tz + ': ERROR - ' + e.message, true);
        }
    });
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', function() {
            const onclick = this.getAttribute('data-action');
            if (onclick && window[onclick]) {
                window[onclick]();
            }
        });
    });
});