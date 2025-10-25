import React, { useState } from 'react';
import { CalendarList } from './components/CalendarList';
import { EventList } from './components/EventList';
import { GoogleAuthButton } from './components/GoogleAuthButton';
import { Calendar } from 'lucide-react';

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleDataChange = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div>
      <div className="header">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Calendar size={32} color="#007bff" />
              <div>
                <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>
                  Multi-Calendar Manager
                </h1>
                <p style={{ color: '#666', fontSize: '14px' }}>
                  Manage all your calendars in one place and prevent scheduling conflicts
                </p>
              </div>
            </div>
            <GoogleAuthButton />
          </div>
        </div>
      </div>

      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <CalendarList onCalendarChange={handleDataChange} />
          </div>
          <div>
            <EventList refreshTrigger={refreshTrigger} onEventChange={handleDataChange} />
          </div>
        </div>

        <div className="card" style={{ marginTop: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>
            How to Use
          </h3>
          <ol style={{ lineHeight: '1.8', paddingLeft: '20px' }}>
            <li>
              <strong>Connect Google Calendar:</strong> Click "Connect Google Calendar" to authenticate
              and access your Google calendars.
            </li>
            <li>
              <strong>Add Calendars:</strong> Add calendars from Google, iCal URLs, or create manual calendars.
            </li>
            <li>
              <strong>Sync Events:</strong> Click "Sync All" to fetch the latest events from your connected calendars.
            </li>
            <li>
              <strong>Detect Conflicts:</strong> The app automatically detects overlapping events and displays
              warnings with conflict details.
            </li>
            <li>
              <strong>Add Events:</strong> Create new events in your manual calendars to keep everything in one place.
            </li>
          </ol>

          <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#e7f3ff', borderRadius: '6px' }}>
            <strong>Setup Instructions:</strong>
            <ul style={{ marginTop: '8px', paddingLeft: '20px', lineHeight: '1.6' }}>
              <li>
                For Google Calendar: Create OAuth credentials in{' '}
                <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">
                  Google Cloud Console
                </a>
              </li>
              <li>Add credentials to the .env file (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET)</li>
              <li>For iCal: Get the public iCal URL from your calendar provider</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
