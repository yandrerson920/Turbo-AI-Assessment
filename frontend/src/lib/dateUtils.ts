import { format, isToday, isYesterday, parseISO } from 'date-fns';

export function formatNoteDate(dateString: string): string {
  const date = parseISO(dateString);
  
  if (isToday(date)) {
    return 'Today';
  }
  
  if (isYesterday(date)) {
    return 'Yesterday';
  }
  
  return format(date, 'MMMM d');
}

export function formatNoteDetailDate(dateString: string): string {
  const date = parseISO(dateString);
  return format(date, "MMMM d, yyyy 'at' h:mma").toLowerCase().replace('am', 'am').replace('pm', 'pm');
}
