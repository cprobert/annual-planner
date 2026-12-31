export type Colour = 'crimson' | 'teal' | 'green' | 'violet' | 'amber' | 'plum' | 'rust';

export interface PlannerEvent {
  id: string;
  title: string;
  /** First day, YYYY-MM-DD. */
  start: string;
  /** Last day, YYYY-MM-DD, inclusive. (Google's all-day end dates are exclusive: convert on import.) */
  end: string;
  /** Local start time, HH:MM. Absent for all-day events. */
  time?: string;
  location?: string;
  notes?: string;
  /** The event's page in Google Calendar. Sample events don't have one. */
  link?: string;
  colour: Colour;
}
