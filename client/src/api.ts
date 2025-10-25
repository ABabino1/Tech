import axios from 'axios';

const API_BASE_URL = '/api';

export interface Calendar {
  id?: number;
  name: string;
  type: 'google' | 'ical' | 'manual';
  color?: string;
  enabled?: boolean;
  google_calendar_id?: string;
  ical_url?: string;
}

export interface Event {
  id?: number;
  calendar_id: number;
  external_id?: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  location?: string;
  all_day?: boolean;
  calendar_name?: string;
  calendar_color?: string;
}

export interface Conflict {
  event1: Event;
  event2: Event;
  overlapMinutes: number;
}

export const api = {
  // Calendar endpoints
  calendars: {
    getAll: () => axios.get<Calendar[]>(`${API_BASE_URL}/calendars`),
    getById: (id: number) => axios.get<Calendar>(`${API_BASE_URL}/calendars/${id}`),
    create: (calendar: Calendar) => axios.post<Calendar>(`${API_BASE_URL}/calendars`, calendar),
    update: (id: number, calendar: Partial<Calendar>) => axios.put<Calendar>(`${API_BASE_URL}/calendars/${id}`, calendar),
    delete: (id: number) => axios.delete(`${API_BASE_URL}/calendars/${id}`),
    sync: (id: number) => axios.post(`${API_BASE_URL}/calendars/${id}/sync`),
    syncAll: () => axios.post(`${API_BASE_URL}/calendars/sync/all`),
    listGoogle: () => axios.get(`${API_BASE_URL}/calendars/google/list`),
  },

  // Event endpoints
  events: {
    getAll: (params?: { start?: string; end?: string; calendar_id?: number }) =>
      axios.get<Event[]>(`${API_BASE_URL}/events`, { params }),
    getByCalendar: (calendarId: number) =>
      axios.get<Event[]>(`${API_BASE_URL}/events/calendar/${calendarId}`),
    create: (event: Event) => axios.post<Event>(`${API_BASE_URL}/events`, event),
    update: (id: number, event: Partial<Event>) =>
      axios.put<Event>(`${API_BASE_URL}/events/${id}`, event),
    delete: (id: number) => axios.delete(`${API_BASE_URL}/events/${id}`),
    getConflicts: (params?: { start?: string; end?: string }) =>
      axios.get<{ hasConflicts: boolean; conflicts: Conflict[] }>(`${API_BASE_URL}/events/conflicts`, { params }),
    getAvailableSlots: (date: string) =>
      axios.get(`${API_BASE_URL}/events/available-slots`, { params: { date } }),
  },

  // Auth endpoints
  auth: {
    getGoogleAuthUrl: () => axios.get<{ authUrl: string }>(`${API_BASE_URL}/auth/google/url`),
    getStatus: () => axios.get<{ authenticated: boolean }>(`${API_BASE_URL}/auth/status`),
  },
};
