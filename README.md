# Multi-Calendar Manager

A full-stack application to manage multiple Google and non-Google calendars with automatic conflict detection and resolution.

## Features

- **Multiple Calendar Support**: Connect Google Calendar, iCal/ICS feeds, and manual calendars
- **Automatic Conflict Detection**: Identifies overlapping meetings and events across all calendars
- **Unified Calendar View**: See all your events in one place
- **Google Calendar Integration**: OAuth 2.0 authentication for secure access
- **iCal/ICS Support**: Import calendars from any provider that supports iCal format
- **Manual Event Management**: Create and manage custom events
- **Real-time Sync**: Keep all calendars up-to-date with one-click synchronization
- **Conflict Alerts**: Visual warnings and detailed information about scheduling conflicts
- **Available Time Slots**: Find free time in your busy schedule

## Technology Stack

### Backend
- Node.js + Express
- TypeScript
- SQLite database
- Google Calendar API
- iCal.js for iCal parsing

### Frontend
- React + TypeScript
- Vite
- Axios for API calls
- date-fns for date manipulation
- Lucide React for icons

## Prerequisites

- Node.js 18+ and npm
- Google Cloud Project (for Google Calendar integration)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 2. Configure Google Calendar API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Calendar API:
   - Navigate to "APIs & Services" > "Library"
   - Search for "Google Calendar API"
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Choose "Web application"
   - Add authorized redirect URI: `http://localhost:3001/api/auth/google/callback`
   - Save the Client ID and Client Secret

### 3. Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Google credentials:

```
PORT=3001

# Google Calendar API credentials
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3001/api/auth/google/callback

# Database
DATABASE_PATH=./calendar.db
```

### 4. Run the Application

```bash
# Development mode (runs both backend and frontend)
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Usage Guide

### 1. Connect Google Calendar

1. Click "Connect Google Calendar" in the top right
2. Authenticate with your Google account
3. Grant calendar access permissions

### 2. Add Calendars

You can add three types of calendars:

#### Google Calendar
1. Click "Add Calendar"
2. Select "Google Calendar" type
3. Enter your Google Calendar ID (e.g., `your-email@gmail.com` or `calendar-id@group.calendar.google.com`)
4. Choose a color and click "Add Calendar"

To find your Google Calendar ID:
- Go to Google Calendar settings
- Select the calendar you want to add
- Find "Calendar ID" in the calendar settings

#### iCal/ICS URL
1. Click "Add Calendar"
2. Select "iCal/ICS URL" type
3. Enter the public iCal URL from your calendar provider
4. Choose a color and click "Add Calendar"

Common iCal URL sources:
- Apple Calendar: Share calendar > Public calendar URL
- Outlook: Calendar settings > Shared calendars > Publish calendar
- Other providers: Look for "Export" or "Subscribe" options

#### Manual Calendar
1. Click "Add Calendar"
2. Select "Manual" type
3. Enter a name and choose a color
4. Click "Add Calendar"

### 3. Sync Calendars

- Click "Sync All" to refresh all calendars at once
- Click "Sync" on individual calendars to refresh just that calendar
- Events are automatically fetched and stored locally

### 4. Manage Events

- **View Events**: All events appear in the "Upcoming Events" section
- **Add Events**: Click "Add Event" to create a new event in a manual calendar
- **Delete Events**: Click the trash icon on manual events to delete them
- **Conflict Detection**: Overlapping events are automatically highlighted

### 5. View Conflicts

When scheduling conflicts are detected:
- A red badge shows the number of conflicts
- A warning banner displays conflict details
- Overlapping duration is shown in minutes

## API Endpoints

### Calendars
- `GET /api/calendars` - List all calendars
- `POST /api/calendars` - Create a new calendar
- `PUT /api/calendars/:id` - Update a calendar
- `DELETE /api/calendars/:id` - Delete a calendar
- `POST /api/calendars/:id/sync` - Sync a specific calendar
- `POST /api/calendars/sync/all` - Sync all calendars

### Events
- `GET /api/events` - List all events (supports filtering)
- `POST /api/events` - Create a manual event
- `PUT /api/events/:id` - Update an event
- `DELETE /api/events/:id` - Delete an event
- `GET /api/events/conflicts` - Detect conflicts
- `GET /api/events/available-slots` - Find available time slots

### Authentication
- `GET /api/auth/google/url` - Get Google OAuth URL
- `GET /api/auth/google/callback` - OAuth callback handler
- `GET /api/auth/status` - Check authentication status

## Project Structure

```
.
├── server/                 # Backend application
│   ├── src/
│   │   ├── database/      # Database setup and queries
│   │   ├── routes/        # API route handlers
│   │   ├── services/      # Business logic services
│   │   ├── types/         # TypeScript type definitions
│   │   └── index.ts       # Server entry point
│   └── tsconfig.json
├── client/                # Frontend application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── api.ts        # API client
│   │   ├── App.tsx       # Main app component
│   │   └── main.tsx      # Entry point
│   ├── index.html
│   └── vite.config.ts
├── package.json
├── .env.example
└── README.md
```

## Development

### Backend Development

```bash
npm run server:dev
```

The server runs on port 3001 with hot reload.

### Frontend Development

```bash
npm run client:dev
```

The client runs on port 3000 with hot reload.

### Building for Production

```bash
npm run build
```

This builds both the server and client for production.

### Running Production Build

```bash
npm start
```

## Troubleshooting

### Google Calendar Authentication Issues

1. Verify your Google Cloud Console settings:
   - Calendar API is enabled
   - OAuth redirect URI is correctly configured
   - Client ID and Secret are correct in `.env`

2. Clear stored tokens:
   ```bash
   rm calendar.db
   ```

### Calendar Sync Failures

1. For Google Calendar:
   - Ensure you're authenticated
   - Check Calendar ID is correct
   - Verify calendar permissions

2. For iCal feeds:
   - Ensure URL is publicly accessible
   - Check that the URL returns valid iCal data
   - Some calendar providers require authentication

### Database Issues

If you encounter database errors, reset the database:
```bash
rm calendar.db
```

The database will be recreated automatically on next server start.

## Future Enhancements

- [ ] Visual calendar grid view
- [ ] Drag-and-drop event rescheduling
- [ ] Smart conflict resolution suggestions
- [ ] Email notifications for conflicts
- [ ] Mobile responsive design
- [ ] Microsoft Outlook integration
- [ ] Recurring events support
- [ ] Event categories and tags
- [ ] Calendar sharing

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues and questions, please open an issue on GitHub.
