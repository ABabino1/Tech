import { Event, ConflictDetectionResult } from '../types';
import { parseISO, isWithinInterval, areIntervalsOverlapping, differenceInMinutes } from 'date-fns';

export class ConflictDetector {
  /**
   * Detects conflicts between events
   * Two events conflict if they overlap in time
   */
  detectConflicts(events: Event[]): ConflictDetectionResult {
    const conflicts: Array<{
      event1: Event;
      event2: Event;
      overlapMinutes: number;
    }> = [];

    // Sort events by start time
    const sortedEvents = [...events].sort((a, b) =>
      new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
    );

    // Compare each event with every other event
    for (let i = 0; i < sortedEvents.length; i++) {
      for (let j = i + 1; j < sortedEvents.length; j++) {
        const event1 = sortedEvents[i];
        const event2 = sortedEvents[j];

        if (this.eventsOverlap(event1, event2)) {
          const overlapMinutes = this.calculateOverlapMinutes(event1, event2);
          conflicts.push({
            event1,
            event2,
            overlapMinutes
          });
        }
      }
    }

    return {
      hasConflicts: conflicts.length > 0,
      conflicts
    };
  }

  /**
   * Check if two events overlap in time
   */
  private eventsOverlap(event1: Event, event2: Event): boolean {
    const start1 = parseISO(event1.start_time);
    const end1 = parseISO(event1.end_time);
    const start2 = parseISO(event2.start_time);
    const end2 = parseISO(event2.end_time);

    return areIntervalsOverlapping(
      { start: start1, end: end1 },
      { start: start2, end: end2 }
    );
  }

  /**
   * Calculate how many minutes two events overlap
   */
  private calculateOverlapMinutes(event1: Event, event2: Event): number {
    const start1 = parseISO(event1.start_time);
    const end1 = parseISO(event1.end_time);
    const start2 = parseISO(event2.start_time);
    const end2 = parseISO(event2.end_time);

    const overlapStart = start1 > start2 ? start1 : start2;
    const overlapEnd = end1 < end2 ? end1 : end2;

    return differenceInMinutes(overlapEnd, overlapStart);
  }

  /**
   * Find available time slots between events
   */
  findAvailableSlots(events: Event[], date: Date, workingHours = { start: 9, end: 17 }): Array<{ start: Date; end: Date }> {
    const sortedEvents = [...events]
      .filter(e => {
        const eventDate = parseISO(e.start_time);
        return eventDate.toDateString() === date.toDateString();
      })
      .sort((a, b) =>
        new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
      );

    const slots: Array<{ start: Date; end: Date }> = [];
    const dayStart = new Date(date);
    dayStart.setHours(workingHours.start, 0, 0, 0);

    const dayEnd = new Date(date);
    dayEnd.setHours(workingHours.end, 0, 0, 0);

    let currentTime = dayStart;

    for (const event of sortedEvents) {
      const eventStart = parseISO(event.start_time);

      if (currentTime < eventStart) {
        slots.push({
          start: new Date(currentTime),
          end: new Date(eventStart)
        });
      }

      const eventEnd = parseISO(event.end_time);
      currentTime = eventEnd > currentTime ? eventEnd : currentTime;
    }

    // Add final slot if there's time remaining
    if (currentTime < dayEnd) {
      slots.push({
        start: new Date(currentTime),
        end: new Date(dayEnd)
      });
    }

    return slots;
  }
}

export const conflictDetector = new ConflictDetector();
