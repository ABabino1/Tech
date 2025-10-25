import { db } from '../database/db';
import { googleCalendarService } from './googleCalendar';
import { icalService } from './icalService';
import { Calendar } from '../types';

export class CalendarSyncService {
  /**
   * Sync all enabled calendars
   */
  async syncAllCalendars() {
    const calendars = await db.all<Calendar>(
      'SELECT * FROM calendars WHERE enabled = 1'
    );

    const results = [];

    for (const calendar of calendars) {
      try {
        let eventCount = 0;

        if (calendar.type === 'google' && calendar.google_calendar_id) {
          eventCount = await googleCalendarService.syncCalendar(
            calendar.id!,
            calendar.google_calendar_id
          );
        } else if (calendar.type === 'ical' && calendar.ical_url) {
          eventCount = await icalService.syncCalendar(
            calendar.id!,
            calendar.ical_url
          );
        }

        results.push({
          calendarId: calendar.id,
          name: calendar.name,
          success: true,
          eventCount
        });
      } catch (error) {
        results.push({
          calendarId: calendar.id,
          name: calendar.name,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return results;
  }

  /**
   * Sync a specific calendar by ID
   */
  async syncCalendar(calendarId: number) {
    const calendar = await db.get<Calendar>(
      'SELECT * FROM calendars WHERE id = ?',
      [calendarId]
    );

    if (!calendar) {
      throw new Error('Calendar not found');
    }

    if (!calendar.enabled) {
      throw new Error('Calendar is disabled');
    }

    let eventCount = 0;

    if (calendar.type === 'google' && calendar.google_calendar_id) {
      eventCount = await googleCalendarService.syncCalendar(
        calendar.id!,
        calendar.google_calendar_id
      );
    } else if (calendar.type === 'ical' && calendar.ical_url) {
      eventCount = await icalService.syncCalendar(
        calendar.id!,
        calendar.ical_url
      );
    }

    return {
      calendarId: calendar.id,
      name: calendar.name,
      eventCount
    };
  }
}

export const calendarSyncService = new CalendarSyncService();
