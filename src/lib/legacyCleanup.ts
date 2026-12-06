/**
 * One-time cleanup of data left on the device by features that were removed
 * (Tasks and Study). Exam data, settings, the offline outbox for exams and
 * deadlines, and the saved login are never touched.
 */
const DONE_FLAG = 'tally-legacy-cleanup-v1';

export function cleanupLegacyLocalData(): void {
  try {
    if (localStorage.getItem(DONE_FLAG)) return;
    const doomed: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;
      const isStudy = key.startsWith('tally-study');
      const isTasks = key.startsWith('tally-tasks');
      // Saved list copies are "tally-offline-v1:<user id>:<list>"; the tasks list is gone.
      const isTaskSnapshot = key.startsWith('tally-offline-v1:') && key.endsWith(':tasks');
      if (isStudy || isTasks || isTaskSnapshot) doomed.push(key);
    }
    doomed.forEach((key) => localStorage.removeItem(key));
    localStorage.setItem(DONE_FLAG, '1');
  } catch {
    /* storage unavailable: nothing to clean, and it will be retried next launch */
  }
}
