import { effectiveEventId } from './event-storage-model.js?v=event-storage-model-5';
import { eventCategory, eventDateLabel } from './event-presentation.js?v=event-presentation-3';
import { eventTimetable } from './event-timetable.js?v=event-timetable-1';

function node(doc, tag, className, text) {
  const element = doc.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function localEventImage(value) {
  // Optional existing images are allowed only from the public local media tree.
  const path = String(value || '').replace(/^\/?(?:\.\/)?/, '');
  return /^public\/events\/media\/[a-z0-9-]+\/[A-Za-z0-9_-]+\.jpg$/.test(path) ? path : '';
}

function lineup(doc, event) {
  const result = doc.createDocumentFragment();
  const timetable = eventTimetable(event);
  const sections = timetable ? timetable.slots.map(slot => ({ label: slot.floor, items: slot.artists })) : event.sections || [];
  const seen = new Set();
  for (const section of sections) {
    const artists = (section.items || []).filter(artist => {
      const key = `${section.label || ''}\0${artist.name}\0${artist.info || ''}`;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
    if (!artists.length) continue;
    const line = node(doc, 'p', 'homepage-lineup');
    if (section.label) line.append(node(doc, 'span', 'homepage-floor', section.label + ': '));
    artists.forEach((artist, index) => {
      if (index) line.append(doc.createTextNode(' · '));
      line.append(node(doc, 'strong', '', artist.name));
      if (artist.info) line.append(doc.createTextNode(' (' + artist.info + ')'));
    });
    result.append(line);
  }
  return result;
}

function eventArticle(doc, event) {
  const article = node(doc, 'article', 'homepage-event');
  const href = `events/${encodeURIComponent(effectiveEventId(event))}/`;
  const title = node(doc, 'h3', 'event-title');
  const category = eventCategory(event);
  title.dataset.category = category.key;
  title.style.setProperty('--event-color', category.color);
  const link = node(doc, 'a', 'homepage-event-link');
  link.href = href;
  link.append(node(doc, 'span', 'event-date', eventDateLabel(event)), doc.createTextNode(' '), node(doc, 'span', 'event-name', event.title));
  title.append(link); article.append(title);
  const imagePath = localEventImage(event.imageUrl);
  if (imagePath) {
    const image = node(doc, 'img', 'homepage-event-image');
    image.src = imagePath; image.alt = ''; image.loading = 'lazy'; image.decoding = 'async';
    article.append(image);
  }
  article.append(lineup(doc, event));
  const more = node(doc, 'a', 'homepage-more', 'More Info');
  more.href = href; more.setAttribute('aria-label', 'Mehr zu ' + event.title);
  article.append(more);
  return article;
}

export function renderUpcomingEvents(root, events) {
  const doc = root.ownerDocument;
  const fragment = doc.createDocumentFragment();
  if (!events.length) fragment.append(node(doc, 'p', 'homepage-empty', 'Aktuell sind keine kommenden Veranstaltungen angekündigt.'));
  else events.forEach(event => fragment.append(eventArticle(doc, event)));
  root.replaceChildren(fragment);
  root.dataset.state = events.length ? 'ready' : 'empty';
}

export function renderUpcomingError(root) {
  root.replaceChildren(node(root.ownerDocument, 'p', 'homepage-error', 'Die kommenden Veranstaltungen konnten nicht geladen werden. Bitte versuche es später erneut oder öffne das vollständige Programm.'));
  root.dataset.state = 'error';
}
