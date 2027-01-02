// Real-life photos of the accessibility features, shown in the feature pop-up.
// To add one: put the image in photos/ and fill in its entry, e.g.
//   'tactile-path': { src: 'photos/tactile-path.jpg', credit: 'Photo: Jane Tan, CC BY-SA 4.0' },
// Entries left as null simply show no photo.
export const PHOTOS = {
  'quiet-room': null,
  'sit-stand-desk': null,
  'low-workbench': null,
  'tactile-path': null,
  'ramp': null,
  'accessible-toilet': null,
  'visual-alarm': null,
  'card-reader': null,
  'earmuffs': null,
  'task-board': null,
  'sensory-garden': null,
  'armrest-bench': null,
  'picnic-table': null,
  'low-counter': null,
  'braille-menu': null,
  'hearing-loop': null,
  'large-monitor': null,
};

// Which photo each feature on each floor uses.
export const FEATURE_PHOTO = {
  ch2: { Q: 'quiet-room', A: 'sit-stand-desk', U: 'low-workbench', y: 'tactile-path', r: 'ramp', H: 'ramp', Y: 'accessible-toilet', V: 'visual-alarm', C: 'card-reader', E: 'earmuffs', M: 'task-board' },
  ch3: { Z: 'sensory-garden', e: 'armrest-bench', O: 'picnic-table', k: 'low-counter', G: 'braille-menu', J: 'hearing-loop', y: 'tactile-path', r: 'ramp', H: 'ramp', Y: 'accessible-toilet' },
  ch4: { A: 'large-monitor', J: 'hearing-loop', y: 'tactile-path', Y: 'accessible-toilet' },
};

export function featurePhoto(chKey, id) {
  const slug = FEATURE_PHOTO[chKey]?.[id];
  return slug ? PHOTOS[slug] || null : null;
}
