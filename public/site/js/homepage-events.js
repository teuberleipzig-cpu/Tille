import { effectiveEventId, eventDates } from './event-storage-model.js?v=event-storage-model-5';

export function berlinCalendarDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(now);
  const value = type => parts.find(part => part.type === type).value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

export function selectUpcomingEvents(events, { today = berlinCalendarDay(), limit = 4 } = {}) {
  const seen = new Set();
  return events.filter(event => {
    if (event.status === 'archived') return false;
    const dates = eventDates(event), id = effectiveEventId(event);
    if (dates.at(-1) < today || seen.has(id)) return false;
    seen.add(id);
    return true;
  }).sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit);
}

// Every multi-day event is stored in each month it touches. Starting at the
// current Berlin month therefore includes ongoing events without archive loads.
export async function loadUpcomingEvents(store, { today = berlinCalendarDay(), limit = 4 } = {}) {
  const manifest = await store.manifest();
  if (!Array.isArray(manifest?.months)) throw new Error('Veranstaltungsübersicht fehlt.');
  const keys = new Set();
  for (const month of manifest.months) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month.key) || keys.has(month.key)
      || !Number.isSafeInteger(month.count) || month.count < 0) {
      throw new Error('Ungültige Veranstaltungsübersicht.');
    }
    keys.add(month.key);
  }
  const months = manifest.months.filter(month => month.key >= today.slice(0, 7))
    .sort((a, b) => a.key.localeCompare(b.key));
  const events = [];
  for (const month of months) {
    const loaded = await store.loadMonth(month.key);
    if (!Array.isArray(loaded) || loaded.length !== month.count) throw new Error('Unvollständige Monatsdaten.');
    events.push(...loaded);
    const selected = selectUpcomingEvents(events, { today, limit });
    if (selected.length >= limit) return selected;
  }
  return selectUpcomingEvents(events, { today, limit });
}
