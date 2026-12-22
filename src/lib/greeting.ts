/** "Good morning" / "Good afternoon" / "Good evening" for the current (or given) hour. */
export function timeGreeting(hour: number = new Date().getHours()): string {
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}
