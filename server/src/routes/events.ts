import { Router } from 'express';
import { db } from '../database/db';
import { Event } from '../types';
import { conflictDetector } from '../services/conflictDetector';

const router = Router();

// Get all events
router.get('/', async (req, res) => {
  try {
    const { start, end, calendar_id } = req.query;

    let sql = `
      SELECT e.*, c.name as calendar_name, c.color as calendar_color
      FROM events e
      JOIN calendars c ON e.calendar_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (start) {
      sql += ' AND e.start_time >= ?';
      params.push(start);
    }

    if (end) {
      sql += ' AND e.end_time <= ?';
      params.push(end);
    }

    if (calendar_id) {
      sql += ' AND e.calendar_id = ?';
      params.push(calendar_id);
    }

    sql += ' ORDER BY e.start_time ASC';

    const events = await db.all<Event>(sql, params);
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get events for a specific calendar
router.get('/calendar/:calendarId', async (req, res) => {
  try {
    const events = await db.all<Event>(
      'SELECT * FROM events WHERE calendar_id = ? ORDER BY start_time ASC',
      [req.params.calendarId]
    );
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Create a manual event
router.post('/', async (req, res) => {
  try {
    const { calendar_id, title, description, start_time, end_time, location, all_day } = req.body;

    if (!calendar_id || !title || !start_time || !end_time) {
      return res.status(400).json({
        error: 'calendar_id, title, start_time, and end_time are required'
      });
    }

    await db.run(
      `INSERT INTO events (calendar_id, title, description, start_time, end_time, location, all_day)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [calendar_id, title, description, start_time, end_time, location, all_day ? 1 : 0]
    );

    const event = await db.get<Event>(
      'SELECT * FROM events WHERE id = last_insert_rowid()'
    );

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update an event
router.put('/:id', async (req, res) => {
  try {
    const { title, description, start_time, end_time, location, all_day } = req.body;

    await db.run(
      `UPDATE events SET
       title = COALESCE(?, title),
       description = COALESCE(?, description),
       start_time = COALESCE(?, start_time),
       end_time = COALESCE(?, end_time),
       location = COALESCE(?, location),
       all_day = COALESCE(?, all_day),
       updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [title, description, start_time, end_time, location, all_day, req.params.id]
    );

    const event = await db.get<Event>(
      'SELECT * FROM events WHERE id = ?',
      [req.params.id]
    );

    res.json(event);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete an event
router.delete('/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Detect conflicts
router.get('/conflicts', async (req, res) => {
  try {
    const { start, end } = req.query;

    let sql = 'SELECT * FROM events WHERE 1=1';
    const params: any[] = [];

    if (start) {
      sql += ' AND start_time >= ?';
      params.push(start);
    }

    if (end) {
      sql += ' AND end_time <= ?';
      params.push(end);
    }

    const events = await db.all<Event>(sql, params);
    const result = conflictDetector.detectConflicts(events);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to detect conflicts' });
  }
});

// Find available time slots
router.get('/available-slots', async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: 'Date parameter is required' });
    }

    const targetDate = new Date(date as string);
    const events = await db.all<Event>(
      `SELECT * FROM events
       WHERE date(start_time) = date(?)
       ORDER BY start_time ASC`,
      [date]
    );

    const slots = conflictDetector.findAvailableSlots(events, targetDate);
    res.json(slots);
  } catch (error) {
    res.status(500).json({ error: 'Failed to find available slots' });
  }
});

export default router;
