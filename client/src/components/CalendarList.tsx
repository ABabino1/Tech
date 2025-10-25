import React, { useState, useEffect } from 'react';
import { Calendar, api } from '../api';
import { RefreshCw, Plus, Trash2, Calendar as CalendarIcon } from 'lucide-react';

interface CalendarListProps {
  onCalendarChange: () => void;
}

export const CalendarList: React.FC<CalendarListProps> = ({ onCalendarChange }) => {
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCalendar, setNewCalendar] = useState<Calendar>({
    name: '',
    type: 'manual',
    color: '#007bff'
  });

  useEffect(() => {
    loadCalendars();
  }, []);

  const loadCalendars = async () => {
    try {
      const response = await api.calendars.getAll();
      setCalendars(response.data);
    } catch (error) {
      console.error('Failed to load calendars:', error);
    }
  };

  const handleSync = async (id?: number) => {
    setLoading(true);
    try {
      if (id) {
        await api.calendars.sync(id);
      } else {
        await api.calendars.syncAll();
      }
      await loadCalendars();
      onCalendarChange();
    } catch (error) {
      console.error('Sync failed:', error);
      alert('Failed to sync calendars');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    try {
      await api.calendars.create(newCalendar);
      setShowAddModal(false);
      setNewCalendar({ name: '', type: 'manual', color: '#007bff' });
      await loadCalendars();
      onCalendarChange();
    } catch (error) {
      console.error('Failed to add calendar:', error);
      alert('Failed to add calendar');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this calendar?')) return;

    try {
      await api.calendars.delete(id);
      await loadCalendars();
      onCalendarChange();
    } catch (error) {
      console.error('Failed to delete calendar:', error);
      alert('Failed to delete calendar');
    }
  };

  const handleToggle = async (id: number, enabled: boolean) => {
    try {
      await api.calendars.update(id, { enabled: !enabled });
      await loadCalendars();
      onCalendarChange();
    } catch (error) {
      console.error('Failed to update calendar:', error);
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600' }}>My Calendars</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
            Add Calendar
          </button>
          <button className="secondary" onClick={() => handleSync()} disabled={loading}>
            <RefreshCw size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
            {loading ? 'Syncing...' : 'Sync All'}
          </button>
        </div>
      </div>

      {calendars.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          <CalendarIcon size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
          <p>No calendars added yet. Add your first calendar to get started!</p>
        </div>
      ) : (
        <div>
          {calendars.map((calendar) => (
            <div key={calendar.id} className="calendar-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: calendar.color || '#007bff'
                  }}
                />
                <div>
                  <div style={{ fontWeight: '500' }}>{calendar.name}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    {calendar.type.toUpperCase()}
                    {calendar.type === 'ical' && calendar.ical_url && ' • ' + calendar.ical_url}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={calendar.enabled !== false}
                    onChange={() => handleToggle(calendar.id!, calendar.enabled !== false)}
                  />
                  Enabled
                </label>
                {calendar.type !== 'manual' && (
                  <button
                    className="secondary"
                    onClick={() => handleSync(calendar.id)}
                    style={{ padding: '4px 8px', fontSize: '12px' }}
                  >
                    Sync
                  </button>
                )}
                <button
                  className="danger"
                  onClick={() => handleDelete(calendar.id!)}
                  style={{ padding: '4px 8px' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '20px', fontSize: '18px' }}>Add New Calendar</h3>
            <div className="form-group">
              <label>Calendar Name</label>
              <input
                type="text"
                value={newCalendar.name}
                onChange={(e) => setNewCalendar({ ...newCalendar, name: e.target.value })}
                placeholder="My Calendar"
              />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select
                value={newCalendar.type}
                onChange={(e) => setNewCalendar({ ...newCalendar, type: e.target.value as any })}
              >
                <option value="manual">Manual</option>
                <option value="google">Google Calendar</option>
                <option value="ical">iCal/ICS URL</option>
              </select>
            </div>
            {newCalendar.type === 'ical' && (
              <div className="form-group">
                <label>iCal URL</label>
                <input
                  type="url"
                  value={newCalendar.ical_url || ''}
                  onChange={(e) => setNewCalendar({ ...newCalendar, ical_url: e.target.value })}
                  placeholder="https://calendar.example.com/calendar.ics"
                />
              </div>
            )}
            {newCalendar.type === 'google' && (
              <div className="form-group">
                <label>Google Calendar ID</label>
                <input
                  type="text"
                  value={newCalendar.google_calendar_id || ''}
                  onChange={(e) => setNewCalendar({ ...newCalendar, google_calendar_id: e.target.value })}
                  placeholder="your-calendar@group.calendar.google.com"
                />
                <small style={{ color: '#666', display: 'block', marginTop: '4px' }}>
                  You need to authenticate with Google first
                </small>
              </div>
            )}
            <div className="form-group">
              <label>Color</label>
              <input
                type="color"
                value={newCalendar.color}
                onChange={(e) => setNewCalendar({ ...newCalendar, color: e.target.value })}
              />
            </div>
            <div className="button-group">
              <button className="secondary" onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
              <button className="primary" onClick={handleAdd}>
                Add Calendar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
