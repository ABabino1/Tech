export interface Calendar {
  id?: number;
  name: string;
  type: 'google' | 'ical' | 'manual';
  color?: string;
  enabled?: boolean;
  google_calendar_id?: string;
  ical_url?: string;
  created_at?: string;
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
  created_at?: string;
  updated_at?: string;
}

export interface Conflict {
  id?: number;
  event_id_1: number;
  event_id_2: number;
  detected_at?: string;
  event1?: Event;
  event2?: Event;
}

export interface AuthToken {
  id?: number;
  provider: string;
  access_token?: string;
  refresh_token?: string;
  expiry_date?: number;
}

export interface ConflictDetectionResult {
  hasConflicts: boolean;
  conflicts: Array<{
    event1: Event;
    event2: Event;
    overlapMinutes: number;
  }>;
}
