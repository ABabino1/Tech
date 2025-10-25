import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { Event } from '../types';
import { db } from '../database/db';

export class GoogleCalendarService {
  private oauth2Client: OAuth2Client;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
  }

  /**
   * Get authorization URL for OAuth flow
   */
  getAuthUrl(): string {
    const scopes = [
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/calendar.events'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
  }

  /**
   * Exchange authorization code for tokens
   */
  async getTokenFromCode(code: string) {
    const { tokens } = await this.oauth2Client.getToken(code);
    this.oauth2Client.setCredentials(tokens);

    // Save tokens to database
    await db.run(
      `INSERT INTO auth_tokens (provider, access_token, refresh_token, expiry_date)
       VALUES (?, ?, ?, ?)`,
      ['google', tokens.access_token, tokens.refresh_token, tokens.expiry_date]
    );

    return tokens;
  }

  /**
   * Load stored tokens and set credentials
   */
  async loadStoredTokens() {
    const token = await db.get<any>(
      'SELECT * FROM auth_tokens WHERE provider = ? ORDER BY created_at DESC LIMIT 1',
      ['google']
    );

    if (token) {
      this.oauth2Client.setCredentials({
        access_token: token.access_token,
        refresh_token: token.refresh_token,
        expiry_date: token.expiry_date
      });
    }

    return !!token;
  }

  /**
   * List all calendars from Google
   */
  async listCalendars() {
    await this.loadStoredTokens();
    const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });

    const response = await calendar.calendarList.list();
    return response.data.items || [];
  }

  /**
   * Fetch events from a specific Google Calendar
   */
  async fetchEvents(calendarId: string, timeMin?: Date, timeMax?: Date): Promise<Event[]> {
    await this.loadStoredTokens();
    const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });

    const response = await calendar.events.list({
      calendarId: calendarId,
      timeMin: timeMin?.toISOString() || new Date().toISOString(),
      timeMax: timeMax?.toISOString(),
      maxResults: 250,
      singleEvents: true,
      orderBy: 'startTime'
    });

    const items = response.data.items || [];
    const events: Event[] = [];

    for (const item of items) {
      if (!item.start || !item.end) continue;

      const startTime = item.start.dateTime || item.start.date;
      const endTime = item.end.dateTime || item.end.date;

      if (!startTime || !endTime) continue;

      events.push({
        calendar_id: 0, // Will be set by caller
        external_id: item.id || undefined,
        title: item.summary || 'Untitled Event',
        description: item.description,
        start_time: startTime,
        end_time: endTime,
        location: item.location,
        all_day: !item.start.dateTime
      });
    }

    return events;
  }

  /**
   * Sync a Google Calendar and store events in database
   */
  async syncCalendar(dbCalendarId: number, googleCalendarId: string) {
    const events = await this.fetchEvents(googleCalendarId);

    // Delete old events for this calendar
    await db.run('DELETE FROM events WHERE calendar_id = ?', [dbCalendarId]);

    // Insert new events
    for (const event of events) {
      await db.run(
        `INSERT INTO events (calendar_id, external_id, title, description, start_time, end_time, location, all_day)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          dbCalendarId,
          event.external_id,
          event.title,
          event.description,
          event.start_time,
          event.end_time,
          event.location,
          event.all_day ? 1 : 0
        ]
      );
    }

    return events.length;
  }
}

export const googleCalendarService = new GoogleCalendarService();
