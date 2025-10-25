import { Router } from 'express';
import { db } from '../database/db';
import { Calendar } from '../types';
import { calendarSyncService } from '../services/calendarSync';
import { googleCalendarService } from '../services/googleCalendar';

const router = Router();

// Get all calendars
router.get('/', async (req, res) => {
  try {
    const calendars = await db.all<Calendar>('SELECT * FROM calendars ORDER BY created_at DESC');
    res.json(calendars);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch calendars' });
  }
});

// Get a specific calendar
router.get('/:id', async (req, res) => {
  try {
    const calendar = await db.get<Calendar>(
      'SELECT * FROM calendars WHERE id = ?',
      [req.params.id]
    );

    if (!calendar) {
      return res.status(404).json({ error: 'Calendar not found' });
    }

    res.json(calendar);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch calendar' });
  }
});

// Create a new calendar
router.post('/', async (req, res) => {
  try {
    const { name, type, color, google_calendar_id, ical_url } = req.body;

    if (!name || !type) {
      return res.status(400).json({ error: 'Name and type are required' });
    }

    await db.run(
      `INSERT INTO calendars (name, type, color, google_calendar_id, ical_url)
       VALUES (?, ?, ?, ?, ?)`,
      [name, type, color || null, google_calendar_id || null, ical_url || null]
    );

    const calendar = await db.get<Calendar>(
      'SELECT * FROM calendars WHERE id = last_insert_rowid()'
    );

    res.status(201).json(calendar);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create calendar' });
  }
});

// Update a calendar
router.put('/:id', async (req, res) => {
  try {
    const { name, color, enabled, ical_url } = req.body;

    await db.run(
      `UPDATE calendars SET name = COALESCE(?, name), color = COALESCE(?, color),
       enabled = COALESCE(?, enabled), ical_url = COALESCE(?, ical_url)
       WHERE id = ?`,
      [name, color, enabled, ical_url, req.params.id]
    );

    const calendar = await db.get<Calendar>(
      'SELECT * FROM calendars WHERE id = ?',
      [req.params.id]
    );

    res.json(calendar);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update calendar' });
  }
});

// Delete a calendar
router.delete('/:id', async (req, res) => {
  try {
    // Delete associated events first
    await db.run('DELETE FROM events WHERE calendar_id = ?', [req.params.id]);
    await db.run('DELETE FROM calendars WHERE id = ?', [req.params.id]);

    res.json({ message: 'Calendar deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete calendar' });
  }
});

// Sync a specific calendar
router.post('/:id/sync', async (req, res) => {
  try {
    const result = await calendarSyncService.syncCalendar(Number(req.params.id));
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to sync calendar'
    });
  }
});

// Sync all calendars
router.post('/sync/all', async (req, res) => {
  try {
    const results = await calendarSyncService.syncAllCalendars();
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to sync calendars' });
  }
});

// List available Google calendars
router.get('/google/list', async (req, res) => {
  try {
    const calendars = await googleCalendarService.listCalendars();
    res.json(calendars);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch Google calendars. Please authenticate first.'
    });
  }
});

export default router;
