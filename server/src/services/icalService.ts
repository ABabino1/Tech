import ICAL from 'ical.js';
import axios from 'axios';
import { Event } from '../types';
import { db } from '../database/db';

export class ICalService {
  /**
   * Fetch and parse iCal feed from URL
   */
  async fetchICalFeed(url: string): Promise<Event[]> {
    try {
      const response = await axios.get(url);
      const icalData = response.data;

      return this.parseICalData(icalData);
    } catch (error) {
      console.error('Error fetching iCal feed:', error);
      throw new Error('Failed to fetch iCal feed');
    }
  }

  /**
   * Parse iCal data string into events
   */
  parseICalData(icalData: string): Event[] {
    const events: Event[] = [];

    try {
      const jcalData = ICAL.parse(icalData);
      const comp = new ICAL.Component(jcalData);
      const vevents = comp.getAllSubcomponents('vevent');

      for (const vevent of vevents) {
        const event = new ICAL.Event(vevent);

        const startDate = event.startDate.toJSDate();
        const endDate = event.endDate.toJSDate();

        events.push({
          calendar_id: 0, // Will be set by caller
          external_id: event.uid,
          title: event.summary || 'Untitled Event',
          description: event.description,
          start_time: startDate.toISOString(),
          end_time: endDate.toISOString(),
          location: event.location,
          all_day: event.startDate.isDate
        });
      }
    } catch (error) {
      console.error('Error parsing iCal data:', error);
      throw new Error('Failed to parse iCal data');
    }

    return events;
  }

  /**
   * Sync an iCal calendar and store events in database
   */
  async syncCalendar(dbCalendarId: number, icalUrl: string) {
    const events = await this.fetchICalFeed(icalUrl);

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

export const icalService = new ICalService();
