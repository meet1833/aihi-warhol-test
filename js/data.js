// Everything a non-coder may want to change lives here.
export const CONFIG = {
  // TODO(owner): real contact details before going live
  email: 'hello@example.com',
  whatsapp: '910000000000', // country code + number, digits only
  // The four stickers on the last screen. Paste each full web address between the quotes. An empty one still shows its sticker, but pressing it does nothing.
  social: { linkedin: '', instagram: '', youtube: '' },
  // The line printed at the bottom of the photo people take at the Eye see You wall.
  caption: 'Be the partner you want to trust.',
};

// ---------- Shot of the month: a short clip and a still with the same name (.mp4 and .jpg) in media/shots. The first line is the one on show.
export const SHOTS = [
  { clip: 'porthole', title: 'Out of the porthole', from: 'From Spacer, for HINT' },
  { clip: 'cover-drive', title: 'The cover drive', from: 'From Teen Tigada, for ZEE5' },
  { clip: 'lookout', title: 'The lookout', from: 'From Jungle Power, for ZEE5' },
];

// ---------- The films that travel up the room, in order.
// url: paste a YouTube, Instagram or website link and the card opens that instead of the player on this page.
// shape: wide | square | tall
// side: imagine | shoot. Whether the film was mostly imagined (AI) or mostly shot.
export const FILMS = [
  { slug: 'seltos', title: 'Kia Seltos', kind: 'Ad film', shape: 'wide', side: 'shoot', url: '' },
  { slug: 'jungle', title: 'Jungle Power', kind: 'ZEE5', shape: 'tall', side: 'imagine', url: '' },
  { slug: 'spacer', title: 'Spacer', kind: 'HINT', shape: 'wide', side: 'imagine', url: '' },
  { slug: 'savdhaan', title: 'Savdhaan Vishraam', kind: 'HINT', shape: 'square', side: 'imagine', url: '' },
  { slug: 'victoris', title: 'Maruti Suzuki Victoris', kind: 'Ad film', shape: 'wide', side: 'shoot', url: '' },
  { slug: 'teen', title: 'Teen Tigada', kind: 'ZEE5', shape: 'tall', side: 'imagine', url: '' },
  { slug: 'rizta', title: 'Ather Rizta', kind: 'Ad film', shape: 'square', side: 'shoot', url: '' },
  { slug: 'oshompurno', title: 'Oshompurno', kind: 'ZEE5', shape: 'wide', side: 'imagine', url: '' },
  { slug: 'coffee', title: 'Coffee King', kind: 'ZEE5', shape: 'square', side: 'imagine', url: '' },
  { slug: 'nambiar', title: 'Nambiar', kind: 'Brand film', shape: 'wide', side: 'shoot', url: '' },
  { slug: 'creatine', title: 'MyFitness Creatine', kind: 'Ad film', shape: 'tall', side: 'shoot', url: '' },
];

// ---------- Imagine and Shoot: the one film behind each poster. Use a film's slug from the list above.
export const BEHIND = { imagine: 'jungle', shoot: 'seltos' };

// ---------- What we make, one row each. The pictures are media/warhol/svc-0.webp to svc-4.webp, in this order.
export const SERVICES = [
  { word: 'Hybrid film', name: 'Hybrid films', ink: '#fb4e2b', line: 'We film your product and people for real, then build the world around them with AI.' },
  { word: 'AI ad film', name: 'AI ad films', ink: '#a9e3cf', line: 'The whole film without a shoot: cast, places, camera, light, sound and grade.' },
  { word: 'Micro-drama', name: 'Micro-dramas', ink: '#f7cf3d', line: 'Vertical episodes with one steady cast and a cliffhanger every time.' },
  { word: 'Animation', name: 'Animation', ink: '#ef7fae', line: 'Mascots, myths, explainers and title sequences.' },
  { word: 'VFX and post', name: 'VFX and post', ink: '#f39a2c', line: 'Screens replaced, logos swapped, skies changed, crew erased, grade finished.' },
];

// ---------- Shoot the face: one swipe, one style. The pictures are media/warhol/her-0.webp to her-7.webp, in this order.
export const STYLES = ['Hyperreal', '2D cartoon', '3D animation', 'Anime', 'Line art', 'Clay', 'Pop art', 'Miniature'];

// ---------- Eye see You: the brands on the wall. Each logo is the file media/brands/<slug>.svg, in the brand's own colours.
// The number after the name: 0 or nothing = no logo yet (the wall shows the name in plain letters);
// 1 = the logo is waiting for approval (it shows only on the preview on this computer, never on the published site); 2 = approved (shows everywhere).
// The colour after the number is the tile behind that logo. Leave it out for white; give one when the logo itself is white or pale.
// To take a brand off the wall, delete its b(...) entry.
const b = (slug, name, logo = 0, tile = '#ffffff') => ({ slug, name, logo, tile });
export const BRANDS = [
  b('chandukaka-saraf', 'Chandukaka Saraf', 1), b('boost', 'Boost', 1, '#e5322d'), b('closeup', 'Closeup', 1, '#fa0001'), b('dashverse', 'Dashverse', 1, '#0b0b10'), b('hint', 'HINT'),
  b('magnum', 'Magnum', 1, '#1b130d'), b('senco', 'Senco', 1), b('agaro', 'Agaro', 1), b('ageasy', 'AGEasy', 1), b('air-arabia', 'Air Arabia', 1),
  b('air-india', 'Air India', 1), b('amazon', 'Amazon', 1), b('azim-premji-foundation', 'Azim Premji Foundation', 1), b('bru', 'BRU', 1), b('maruti-suzuki', 'Maruti Suzuki', 1),
  b('indian-idol', 'Indian Idol', 1), b('dbs-bank', 'DBS Bank', 1), b('gm-modular', 'GM Modular', 1), b('horlicks', 'Horlicks', 1), b('kuku', 'Kuku', 1),
  b('idp', 'IDP', 1), b('jio-studios', 'Jio Studios', 1), b('kosol', 'Kosol Energie', 1), b('mahindra', 'Mahindra', 1), b('mci', 'MCI', 1),
  b('milton', 'Milton', 1), b('mobikwik', 'MobiKwik', 1), b('mrf', 'MRF', 1, '#ed1c24'), b('myfitness', 'MyFitness', 1, '#00aeef'), b('nambiar', 'Nambiar', 1),
  b('oleev', 'Oleev', 1), b('parachute', 'Parachute', 1), b('reliance-trends', 'Reliance Trends', 1, '#111827'), b('shein', 'SHEIN', 1), b('allen', 'Allen', 1, '#0266da'),
  b('tata-motors', 'Tata Motors', 1, '#00529c'), b('tbrx', 'TBRX', 1, '#061649'), b('xyxx', 'XYXX', 1, '#000000'), b('yes-madam', 'Yes Madam', 1), b('zee5', 'ZEE5', 1, '#191921'),
];
