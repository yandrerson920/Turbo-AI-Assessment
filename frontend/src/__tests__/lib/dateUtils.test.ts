import { formatNoteDate, formatNoteDetailDate } from '@/lib/dateUtils';

describe('dateUtils', () => {
  describe('formatNoteDate', () => {
    it('should return "Today" for today\'s date', () => {
      const today = new Date().toISOString();
      expect(formatNoteDate(today)).toBe('Today');
    });

    it('should return "Yesterday" for yesterday\'s date', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(formatNoteDate(yesterday.toISOString())).toBe('Yesterday');
    });

    it('should return "Month Day" format for older dates', () => {
      const oldDate = new Date('2024-07-15T12:00:00');
      const result = formatNoteDate(oldDate.toISOString());
      expect(result).toBe('July 15');
    });

    it('should handle January correctly', () => {
      const janDate = new Date('2024-01-01T12:00:00');
      const result = formatNoteDate(janDate.toISOString());
      expect(result).toBe('January 1');
    });

    it('should handle December correctly', () => {
      const decDate = new Date('2024-12-25T12:00:00');
      const result = formatNoteDate(decDate.toISOString());
      expect(result).toBe('December 25');
    });
  });

  describe('formatNoteDetailDate', () => {
    it('should format date with time in lowercase am/pm', () => {
      const testDate = new Date('2024-07-21T15:35:00');
      const result = formatNoteDetailDate(testDate.toISOString());
      expect(result).toMatch(/july 21, 2024 at \d{1,2}:\d{2}(am|pm)/);
    });

    it('should handle morning times (AM)', () => {
      const morningDate = new Date('2024-07-21T08:15:00');
      const result = formatNoteDetailDate(morningDate.toISOString());
      expect(result).toContain('8:15am');
    });

    it('should handle afternoon times (PM)', () => {
      const afternoonDate = new Date('2024-07-21T14:30:00');
      const result = formatNoteDetailDate(afternoonDate.toISOString());
      expect(result).toContain('2:30pm');
    });

    it('should include month, day, year format', () => {
      const testDate = new Date('2025-12-24T11:13:00');
      const result = formatNoteDetailDate(testDate.toISOString());
      expect(result).toContain('december 24, 2025');
    });

    it('should handle midnight', () => {
      const midnight = new Date('2024-07-21T00:00:00');
      const result = formatNoteDetailDate(midnight.toISOString());
      expect(result).toContain('12:00am');
    });

    it('should handle noon', () => {
      const noon = new Date('2024-07-21T12:00:00');
      const result = formatNoteDetailDate(noon.toISOString());
      expect(result).toContain('12:00pm');
    });
  });
});
