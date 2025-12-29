/**
 * Tests for type utilities and constants.
 */
import {
  CATEGORY_COLORS,
  getCategoryBgColor,
  getCategoryDotColor,
} from '@/types';

describe('types/index', () => {
  describe('CATEGORY_COLORS', () => {
    it('should have colors for Random Thoughts', () => {
      expect(CATEGORY_COLORS['Random Thoughts']).toBeDefined();
      expect(CATEGORY_COLORS['Random Thoughts'].dot).toBe('#E8998D');
      expect(CATEGORY_COLORS['Random Thoughts'].bg).toBe('#F5D5CE');
    });

    it('should have colors for School', () => {
      expect(CATEGORY_COLORS['School']).toBeDefined();
      expect(CATEGORY_COLORS['School'].dot).toBe('#ECC94B');
      expect(CATEGORY_COLORS['School'].bg).toBe('#FAF0C8');
    });

    it('should have colors for Personal', () => {
      expect(CATEGORY_COLORS['Personal']).toBeDefined();
      expect(CATEGORY_COLORS['Personal'].dot).toBe('#68D391');
      expect(CATEGORY_COLORS['Personal'].bg).toBe('#C6F6D5');
    });
  });

  describe('getCategoryBgColor', () => {
    it('should return correct background color for Random Thoughts', () => {
      expect(getCategoryBgColor('Random Thoughts')).toBe('#F5D5CE');
    });

    it('should return correct background color for School', () => {
      expect(getCategoryBgColor('School')).toBe('#FAF0C8');
    });

    it('should return correct background color for Personal', () => {
      expect(getCategoryBgColor('Personal')).toBe('#C6F6D5');
    });

    it('should return default color for null category', () => {
      expect(getCategoryBgColor(null)).toBe('#F5EDE4');
    });

    it('should return default color for unknown category', () => {
      expect(getCategoryBgColor('Unknown Category')).toBe('#F5EDE4');
    });

    it('should return default color for empty string', () => {
      expect(getCategoryBgColor('')).toBe('#F5EDE4');
    });
  });

  describe('getCategoryDotColor', () => {
    it('should return correct dot color for Random Thoughts', () => {
      expect(getCategoryDotColor('Random Thoughts')).toBe('#E8998D');
    });

    it('should return correct dot color for School', () => {
      expect(getCategoryDotColor('School')).toBe('#ECC94B');
    });

    it('should return correct dot color for Personal', () => {
      expect(getCategoryDotColor('Personal')).toBe('#68D391');
    });

    it('should return default color for null category', () => {
      expect(getCategoryDotColor(null)).toBe('#718096');
    });

    it('should return default color for unknown category', () => {
      expect(getCategoryDotColor('Unknown Category')).toBe('#718096');
    });

    it('should return default color for empty string', () => {
      expect(getCategoryDotColor('')).toBe('#718096');
    });
  });
});


