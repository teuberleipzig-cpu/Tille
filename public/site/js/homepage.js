import { createPublicEventStore } from './event-store.js?v=event-store-5';
import { loadUpcomingEvents } from './homepage-events.js?v=homepage-events-1';
import { renderUpcomingEvents, renderUpcomingError } from './homepage-render.js?v=homepage-render-1';
import { legacyDatesTarget } from './homepage-routing.js?v=homepage-routing-1';

const legacy = legacyDatesTarget(location.href);
if (legacy) location.replace(legacy);
else {
  const root = document.getElementById('upcoming-events');
  if (root) {
    loadUpcomingEvents(createPublicEventStore())
      .then(events => renderUpcomingEvents(root, events))
      .catch(() => renderUpcomingError(root));
  }
}
