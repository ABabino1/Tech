import React, { useState, useEffect } from 'react';
import { Event, api } from '../api';
import { Plus, Trash2, Clock, MapPin, AlertTriangle } from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface EventListProps {
  refreshTrigger: number;
  onEventChange: () => void;
}

export const EventList: React.FC<EventListProps> = ({ refreshTrigger, onEventChange }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [calendars, setCalendars] = useState<any[]>([]);
  const [newEvent, setNewEvent] = useState<Partial<Event>>({
    title: '',
    start_time: '',
    end_time: '',
    calendar_id: 0
  });

  useEffect(() => {
    loadEvents();
    loadCalendars();
  }, [refreshTrigger]);

  const loadEvents = async () => {
    try {
      const response = await api.events.getAll();
      setEvents(response.data);

      const conflictsResponse = await api.events.getConflicts();
      setConflicts(conflictsResponse.data.conflicts);
    } catch (error) {
      console.error('Failed to load events:', error);
    }
  };

  const loadCalendars = async () => {
    try {
      const response = await api.calendars.getAll();
      setCalendars(response.data.filter(c => c.enabled !== false));
    } catch (error) {
      console.error('Failed to load calendars:', error);
    }
  };

  const handleAdd = async () => {
    if (!newEvent.title || !newEvent.start_time || !newEvent.end_time || !newEvent.calendar_id) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await api.events.create(newEvent as Event);
      setShowAddModal(false);
      setNewEvent({ title: '', start_time: '', end_time: '', calendar_id: 0 });
      await loadEvents();
      onEventChange();
    } catch (error) {
      console.error('Failed to add event:', error);
      alert('Failed to add event');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this event?')) return;

    try {
      await api.events.delete(id);
      await loadEvents();
      onEventChange();
    } catch (error) {
      console.error('Failed to delete event:', error);
      alert('Failed to delete event');
    }
  };

  const formatEventTime = (event: Event) => {
    try {
      const start = parseISO(event.start_time);
      const end = parseISO(event.end_time);

      if (event.all_day) {
        return format(start, 'MMM dd, yyyy');
      }

      return `${format(start, 'MMM dd, h:mm a')} - ${format(end, 'h:mm a')}`;
    } catch {
      return 'Invalid date';
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600' }}>
          Upcoming Events
          {conflicts.length > 0 && (
            <span className="conflict-badge">
              {conflicts.length} Conflict{conflicts.length > 1 ? 's' : ''}
            </span>
          )}
        </h2>
        <button className="primary" onClick={() => setShowAddModal(true)}>
          <Plus size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
          Add Event
        </button>
      </div>

      {conflicts.length > 0 && (
        <div className="conflict-warning">
          <AlertTriangle size={16} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          <strong>Warning:</strong> You have {conflicts.length} scheduling conflict{conflicts.length > 1 ? 's' : ''}!
          <div style={{ marginTop: '8px' }}>
            {conflicts.map((conflict, idx) => (
              <div key={idx} style={{ fontSize: '12px', marginTop: '4px' }}>
                • "{conflict.event1.title}" overlaps with "{conflict.event2.title}" ({conflict.overlapMinutes} min)
              </div>
            ))}
          </div>
        </div>
      )}

      {events.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          <Clock size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
          <p>No events yet. Add an event or sync your calendars!</p>
        </div>
      ) : (
        <div>
          {events.map((event) => (
            <div
              key={event.id}
              className="event-item"
              style={{ borderLeftColor: event.calendar_color || '#007bff' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                  <div style={{ fontWeight: '600', marginBottom: '4px' }}>{event.title}</div>
                  <div style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>
                    <Clock size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                    {formatEventTime(event)}
                  </div>
                  {event.location && (
                    <div style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>
                      <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                      {event.location}
                    </div>
                  )}
                  {event.calendar_name && (
                    <div style={{ fontSize: '12px', color: '#888' }}>
                      Calendar: {event.calendar_name}
                    </div>
                  )}
                </div>
                {!event.external_id && (
                  <button
                    className="danger"
                    onClick={() => handleDelete(event.id!)}
                    style={{ padding: '4px 8px' }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '20px', fontSize: '18px' }}>Add New Event</h3>
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                placeholder="Team Meeting"
              />
            </div>
            <div className="form-group">
              <label>Calendar *</label>
              <select
                value={newEvent.calendar_id}
                onChange={(e) => setNewEvent({ ...newEvent, calendar_id: Number(e.target.value) })}
              >
                <option value={0}>Select a calendar</option>
                {calendars.map((cal) => (
                  <option key={cal.id} value={cal.id}>
                    {cal.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Start Time *</label>
              <input
                type="datetime-local"
                value={newEvent.start_time}
                onChange={(e) => setNewEvent({ ...newEvent, start_time: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>End Time *</label>
              <input
                type="datetime-local"
                value={newEvent.end_time}
                onChange={(e) => setNewEvent({ ...newEvent, end_time: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                value={newEvent.location || ''}
                onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                placeholder="Conference Room A"
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={newEvent.description || ''}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                placeholder="Add details about the event..."
                rows={3}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px' }}
              />
            </div>
            <div className="button-group">
              <button className="secondary" onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
              <button className="primary" onClick={handleAdd}>
                Add Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
