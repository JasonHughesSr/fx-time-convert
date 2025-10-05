# Installation Instructions for FX Time Convert Extension

## For Firefox

1. **Open Firefox Developer Tools**:
   - Open Firefox
   - Type `about:debugging` in the address bar and press Enter

2. **Load the Extension**:
   - Click "This Firefox" in the left sidebar
   - Click "Load Temporary Add-on..." button
   - Navigate to the `src` folder of this project
   - Select the `manifest.json` file
   - Click "Open"

3. **Verify Installation**:
   - You should see a clock icon in your browser toolbar
   - Click the icon to open the time zone popup
   - You should see your local time plus default time zones

4. **Configure Time Zones**:
   - Click "Edit time zones" in the popup, OR
   - Right-click the extension icon → "Manage Extension" → "Options"
   - Add/remove time zones as needed
   - Click "Save" to persist changes

## Extension Features

✅ **Custom Clock Icon**: Red and blue hour hands at 1 and 6 o'clock  
✅ **Local Time Display**: Shows your browser's current time and date  
✅ **Configurable Time Zones**: Add any IANA time zone identifier  
✅ **Persistent Storage**: Settings saved in browser storage  
✅ **Quick Add**: Click examples to add common time zones  

## Default Time Zones Included

- America/Chicago (Central Time)
- Asia/Kolkata (India Standard Time)
- Europe/London (GMT/BST)  
- Asia/Tokyo (Japan Standard Time)

## Troubleshooting

**Extension not showing**: Reload the extension in about:debugging  
**Times not updating**: Check browser permissions for storage  
**Invalid timezone**: Use proper IANA identifiers (e.g., America/New_York)

The extension automatically updates times every second and displays friendly timezone names when possible.