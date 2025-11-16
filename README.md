# Job Application Tracker Chrome Extension

A Chrome extension to automatically extract job posting data from LinkedIn, Greenhouse, and Workday and send it directly to Google Sheets using OAuth authentication.

## Features

- ✅ **Automatic Data Extraction**: Extracts job data from LinkedIn, Greenhouse, and Workday job postings
- ✅ **Google Sheets Integration**: Direct integration with Google Sheets via OAuth 2.0
- ✅ **Multi-Platform Support**: Works with LinkedIn, Greenhouse, and Workday
- ✅ **Dark Mode**: Toggle between light and dark themes
- ✅ **Auto-Refresh**: Automatically extracts data when you open the extension popup
- ✅ **Compact UI**: Clean, modern interface optimized for quick data entry
- ✅ **Persistent Storage**: Remembers your Google Sheets URL and preferences

## Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Chrome browser

### Setup Steps

1. **Clone this repository**
   ```bash
   git clone <your-repo-url>
   cd job_application_chrome_extension
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Set up Google OAuth credentials**
   - Follow the instructions in [OAUTH_SETUP.md](./OAUTH_SETUP.md)
   - Update the `client_id` in `manifest.json` with your OAuth client ID

5. **Load the extension in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist/` folder from this project

## Usage

1. **Sign in with Google**
   - Open the extension popup
   - Click "Sign in with Google"
   - Grant permissions to access Google Sheets

2. **Configure Google Sheets URL**
   - Paste your Google Sheets URL in the "Google Sheets URL" field
   - Click "Save"
   - The extension will automatically create headers if needed

3. **Extract Job Data**
   - Navigate to a job posting on LinkedIn, Greenhouse, or Workday
   - Click the extension icon
   - Data will be automatically extracted and populated in the form
   - Review and edit the data if needed
   - Click "Send to Sheets" to add it to your spreadsheet

## Supported Platforms

- **LinkedIn**: Job postings on `linkedin.com/jobs/*`
- **Greenhouse**: Job postings on `boards.greenhouse.io/*` and `job-boards.greenhouse.io/*`
- **Workday**: Job postings on `*.myworkdayjobs.com/*`

## Development

### Build Commands

- `npm run build` - Build the extension (TypeScript compilation + asset copying)
- `npm run dev` - Watch mode for development (TypeScript watch)
- `npm run type-check` - Type check without emitting files

### Project Structure

```
job_application_chrome_extension/
├── src/                    # Source TypeScript files
│   ├── extractors/        # Platform-specific extractors
│   ├── background.ts      # Service worker
│   ├── content.ts         # Content script
│   ├── popup.ts           # Popup UI logic
│   ├── oauth.ts           # OAuth helper functions
│   └── sheets-api.ts      # Google Sheets API helpers
├── dist/                  # Build output (auto-generated)
├── manifest.json          # Extension manifest
└── tsconfig.json          # TypeScript configuration
```

## Troubleshooting

If you encounter issues, check [OAUTH_TROUBLESHOOTING.md](./OAUTH_TROUBLESHOOTING.md) for common OAuth-related problems.

### Common Issues

- **"Content script not loaded"**: Refresh the job posting page and try again
- **OAuth errors**: Ensure your OAuth credentials are correctly configured in `manifest.json`
- **Data not extracting**: Check the browser console (F12) for error messages

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Acknowledgments

Built with TypeScript, Chrome Extensions API, and Google Sheets API.

