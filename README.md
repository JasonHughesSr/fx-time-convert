# FX Time Convert

A Firefox extension for easy time zone conversion. Shows your current browser time plus configurable world time zones in a convenient popup.

## Use Case

**Working across time zones has never been easier.** Whether you're coordinating with remote teams, scheduling international meetings, or simply curious about what time it is for friends and family around the world, FX Time Convert puts world times at your fingertips.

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

### Why FX Time Convert?

Instead of opening multiple tabs, using external websites, or doing mental calculations, get instant access to all the time zones that matter to you with a single click. The extension stays out of your way until you need it, then provides accurate, up-to-date time information in a clean, readable format.

## Features

- **Custom Clock Icon**: Features a distinctive clock with red and blue hour hands pointing to 1 o'clock and 6 o'clock respectively
- **Current Browser Time**: Always shows your local time at the top of the popup with full date/time information  
- **Configurable Time Zones**: Add any IANA time zone (e.g., Central Time, India Time) via the settings page
- **Browser Storage**: Your time zone preferences are saved and synced across browser sessions
- **Clean Interface**: Minimal, easy-to-read popup with clearly labeled time zones

## Default Time Zones

The extension comes pre-configured with these commonly used time zones:
- **America/Chicago** (Central Time)
- **Asia/Kolkata** (India Standard Time) 
- **Europe/London** (GMT/BST)
- **Asia/Tokyo** (Japan Standard Time)

## Installation

1. Open Firefox and navigate to `about:debugging`
2. Click "This Firefox" in the left sidebar
3. Click "Load Temporary Add-on"
4. Navigate to the `src` folder and select `manifest.json`

## Usage

### Quick Start
1. **View Times**: Click the clock icon in your browser toolbar to see current times across all your configured zones
2. **Add Time Zones**: Right-click the extension icon and select "Manage Extension" → "Options", or click "Edit time zones" in the popup
3. **Quick Add**: Use the clickable examples in the options page to quickly add common time zones

### Real-World Scenarios

**Morning Team Standup**: It's 9 AM your time - check if it's a reasonable hour for your colleagues in Mumbai (2:30 PM) and London (2 PM) before starting the video call.

**Client Follow-up**: Before sending that important email to your Tokyo client, see that it's currently 11 PM there - maybe wait until their morning.

**Social Media Scheduling**: Planning to post on social media? Check what time it is in your key audience regions to maximize engagement.

**International Meeting**: Proposing 3 PM your time for a meeting? Instantly see that's 8 PM in London and 12:30 AM the next day in Mumbai - time to suggest a different slot.

## Time Zone Format

Uses IANA time zone identifiers like:
- `America/New_York` (Eastern Time)
- `Europe/Paris` (Central European Time) 
- `Asia/Shanghai` (China Standard Time)
- `Australia/Sydney` (Australian Eastern Time)

## Development

Built with:
- Manifest V3 for Firefox extensions
- Vanilla JavaScript (no frameworks)
- Browser storage API for persistence
- Intl.DateTimeFormat for accurate time zone handling
