# FX Timezones (Originally FX Time Convert)

A powerful Firefox extension for easy time zone conversion with advanced features. Shows your current browser time plus configurable world time zones in a convenient popup with custom timestamp selection, dark mode, and clipboard integration.

## Use Case

**Working across time zones has never been easier.** Whether you're coordinating with remote teams, scheduling international meetings, or simply curious about what time it is for friends and family around the world, FX Timezones puts world times at your fingertips.

### Perfect for:

- **Remote Workers & Digital Nomads**: Quickly check team member time zones before sending that Slack message or scheduling a call
- **International Business**: Know when your clients, partners, or colleagues are likely to be available
- **Project Managers**: Coordinate across global teams without the mental math of time zone conversion
- **Travelers**: Keep track of home time while abroad, or plan calls back home
- **Content Creators**: Schedule posts and live streams for optimal audience engagement across regions
- **Customer Support**: Provide better service by understanding customer time zones
- **Online Gamers**: Coordinate raid times and events with international guild members
- **Stock Traders**: Monitor global market hours and trading sessions
- **Students & Educators**: Schedule virtual classes and study sessions with international participants
- **Developers & System Admins**: Copy precise timestamps for logs, APIs, and debugging

### Why FX Timezones?

Instead of opening multiple tabs, using external websites, or doing mental calculations, get instant access to all the time zones that matter to you with a single click. The extension stays out of your way until you need it, then provides accurate, up-to-date time information in a clean, readable format with powerful features for professionals.

## Features

### 🕐 Core Time Display
- **Custom Clock Icon**: Features a distinctive clock with red and blue hour hands pointing to 1 o'clock and 6 o'clock respectively
- **Current Browser Time**: Always shows your local time at the top of the popup with full date/time information  
- **Configurable Time Zones**: Add any IANA time zone (e.g., Central Time, India Time) via the settings page
- **Smart Date Display**: Shows full date when timezone crosses date boundaries, time-only when same date
- **Browser Storage**: Your time zone preferences are saved and synced across browser sessions

### 📅 Custom Timestamp Selection
- **Timestamp Picker**: Click the 📅 button to select any date and time (past or future)
- **Global Conversion**: All configured timezones update to show the equivalent time
- **Meeting Planning**: Perfect for scheduling across multiple timezones
- **Historical Analysis**: Check what time events occurred in different regions

### 📋 Clipboard Integration
- **One-Click Copy**: Click any timestamp to copy ISO 8601 format with UTC offset
- **Copy Icons**: 📋 icons next to each timestamp indicate clickability
- **Standard Format**: Copies timestamps like `2025-10-10T10:54:06+12:00`
- **Visual Feedback**: Shows "✓ Copied!" confirmation when successful

### 🌙 Dark Mode Support
- **Toggle Button**: Click 🌙/☀️ icon to switch between light and dark themes
- **Persistent Preference**: Dark mode setting is remembered across sessions
- **Full Theme**: All elements (popup, modal, buttons) adapt to dark mode
- **Eye-Friendly**: Reduces strain during low-light usage

### ⚙️ Enhanced Options Page
- **Autocomplete Input**: Type-ahead suggestions for 60+ common timezones
- **Quick Add Examples**: Click timezone examples to add instantly
- **Drag to Reorder**: Visual reordering of timezone list (visual feedback)
- **Validation**: Real-time timezone validation prevents invalid entries
- **Exit Button**: Convenient tab closing functionality

### 🎨 User Experience
- **Clean Interface**: Minimal, easy-to-read popup with clearly labeled time zones
- **Responsive Design**: Adapts to different screen sizes and popup dimensions
- **Hover Effects**: Interactive elements provide clear visual feedback
- **Error Handling**: Graceful fallbacks for edge cases and network issues

## Default Time Zones

The extension comes pre-configured with these commonly used time zones:
- **America/Chicago** (Central Time)
- **Asia/Kolkata** (India Standard Time) 
- **Europe/London** (GMT/BST)
- **Asia/Tokyo** (Japan Standard Time)

## Installation

### For Development/Testing:
1. Open Firefox and navigate to `about:debugging`
2. Click "This Firefox" in the left sidebar
3. Click "Load Temporary Add-on"
4. Navigate to the `src` folder and select `manifest.json`

### For Production Use:
*Coming soon to Firefox Add-ons store*

## Usage Guide

### 🚀 Quick Start
1. **View Times**: Click the clock icon in your browser toolbar to see current times across all your configured zones
2. **Add Time Zones**: Click "Edit time zones" in the popup footer
3. **Quick Add**: Use the clickable timezone examples or autocomplete input
4. **Copy Timestamps**: Click any time display to copy ISO 8601 format to clipboard

#### Firefox for Android
- Open the Firefox menu → **Add-ons** → tap **FX Timezones**
- The extension launches in a full-page tab optimized for mobile layouts
- All features (dark mode, custom timestamp, copy to clipboard) work the same as on desktop

### 📅 Custom Timestamp Features

#### Setting a Custom Time:
1. Click the **📅** button in the popup header
2. Select any date and time using the picker
3. Click **"Apply"** to see that time across all timezones
4. Click **"Reset to Now"** to return to live time

#### Use Cases for Custom Timestamps:
- **Meeting Scheduling**: "What time would 3 PM EST on Friday be in Tokyo?"
- **Event Planning**: Check timezone equivalents for conference calls
- **Travel Planning**: See arrival times across multiple destinations
- **Historical Analysis**: Check past events across timezones

### 📋 Copying Timestamps

#### How to Copy:
- Click any timestamp (look for the 📋 icon)
- Timestamp is automatically copied in ISO 8601 format
- Green "✓ Copied!" confirmation appears briefly

#### Copy Format:
```
2025-10-10T10:54:06+12:00
```
Perfect for:
- API requests and responses
- Database entries
- Log files and debugging
- Documentation and reports

### 🌙 Dark Mode

#### Activating Dark Mode:
- Click the **🌙** icon in the popup header
- Icon changes to **☀️** when dark mode is active
- Setting is automatically saved and synced

#### Benefits:
- Reduced eye strain in low-light conditions
- Professional appearance
- Battery savings on OLED displays

### ⚙️ Managing Time Zones

#### Adding Time Zones:
1. Click **"Edit time zones"** in popup footer
2. Type in the input field (autocomplete will suggest options)
3. Click timezone examples for instant addition
4. Click **"Add"** button or press Enter

#### Removing Time Zones:
- Click **"Remove"** button next to any timezone in the options page
- Changes are saved automatically

#### Supported Formats:
Use IANA time zone identifiers like:
- `America/New_York` (Eastern Time)
- `Europe/Paris` (Central European Time) 
- `Asia/Shanghai` (China Standard Time)
- `Australia/Sydney` (Australian Eastern Time)
- `UTC` (Coordinated Universal Time)

### 🛠️ Real-World Scenarios

**Morning Team Standup**: It's 9 AM your time - check if it's a reasonable hour for your colleagues in Mumbai (2:30 PM) and London (2 PM) before starting the video call.

**Client Follow-up**: Before sending that important email to your Tokyo client, see that it's currently 11 PM there - maybe wait until their morning.

**API Development**: Copy precise timestamps for API testing, log analysis, or database queries with proper timezone context.

**International Meeting**: Proposing 3 PM your time for a meeting? Use the custom timestamp picker to see exactly when that would be in all participant timezones.

**Conference Planning**: Planning a global webinar? Set the timestamp to your proposed time and immediately see the impact across all major timezones.

## Keyboard Shortcuts

- **Enter**: Add timezone when typing in options input field
- **Escape**: Close timestamp picker modal
- **Click outside modal**: Close timestamp picker

## Browser Compatibility

- **Firefox (desktop)**: Fully supported (Manifest V3)
- **Firefox for Android**: Supported via full-page interface launched from the Add-ons menu
- **Chrome/Edge**: Compatible (with minor API differences)
- **Storage**: Uses the WebExtension storage APIs — attempts `browser.storage.sync` so data can travel with your Firefox profile, and transparently falls back to `browser.storage.local` when sync is missing (such as on Android)

## Privacy & Data

- **No external servers**: All processing happens locally
- **No data collection**: Extension doesn't track or transmit user data
- **Browser storage only**: Preferences stay inside your browser profile (sync is optional and uses Firefox's encrypted profile storage)
- **No permissions abuse**: Only requests necessary storage permissions

## Development

Built with:
- **Manifest V3** service worker for modern Firefox compatibility (including Android)
- **Vanilla JavaScript** (no frameworks - fast and lightweight)
- **Browser Storage API** with sync-aware helpers for persistence

### How storage works

- The popup, options page, and debug helper all call small `storageGet`/`storageSet` utilities.
- Each utility first tries `browser.storage.sync` so that, when Firefox Sync is turned on, your timezone list and dark-mode choice follow you to other signed-in devices.
- If `storage.sync` throws (common on Firefox for Android, or when the user disables Sync), the code automatically retries with `browser.storage.local` so nothing is lost.
- Both storage areas live entirely in the browser – no external servers are involved, and the same data schema is written to whichever area is available.
- **Intl.DateTimeFormat** for accurate time zone handling
- **CSS Grid & Flexbox** for responsive layouts
- **Content Security Policy** compliant code

### Project Structure:
```
src/
├── manifest.json          # Extension manifest
├── icons/
│   └── clock.svg          # Extension icon
├── popup/
│   ├── popup.html         # Main popup interface
│   ├── popup.css          # Styling and dark mode
│   └── popup.js           # Core functionality
└── options/
    ├── options.html       # Settings page
    ├── options.js         # Settings logic
    └── options-ui.js      # UI interactions
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test across different timezones
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Version History

- **v0.0.1**: Initial release with basic timezone display
- **v0.0.2**: Added custom timestamp picker and clipboard integration
- **v0.1.0**: Dark mode support and enhanced UI
- **v0.5.0**: Autocomplete input and improved options page
- **v1.0.1**: Submitted to Firefox Add-on Developer Hub (10/09/2025)

---

**Made with ❤️ for the global remote work community**
