// Full template styling and layout geometry definitions

export const TEMPLATES = [
  {
    id: 'one-wish-willow',
    name: 'One Wish Willow',
    shots: 4,
    size: '6 × 2 in strip',
    category: 'Events',
    badge: 'HALLOWEEN',
    badgeColor: 'bg-blue-500',
    frameBg: '#991b1b', // Crimson red
    textColor: '#ffffff',
    layoutType: 'strip-4',
    isGrid: false,
    headerDeco: null,
    footerDeco: null,
    stickers: []
  },
  {
    id: 'devilish-charm',
    name: 'Devilish Charm',
    shots: 4,
    size: '6 × 2 in strip',
    category: 'Events',
    badge: 'HALLOWEEN',
    badgeColor: 'bg-blue-500',
    frameBg: '#f8fafc', // Ghost silver
    textColor: '#dc2626',
    layoutType: 'strip-4',
    isGrid: false,
    headerDeco: null,
    footerDeco: null,
    stickers: []
  },
  {
    id: 'caution-too-hot',
    name: 'Caution! Too Hot',
    shots: 4,
    size: '6 × 2 in strip',
    category: 'Special Formats',
    badge: 'HALLOWEEN',
    badgeColor: 'bg-blue-500',
    frameBg: '#090d16', // Dark hazard black
    textColor: '#facc15',
    layoutType: 'strip-4',
    isGrid: false,
    headerDeco: null,
    footerDeco: null,
    stickers: []
  },
  {
    id: 'halloween-night',
    name: 'Halloween Spooky',
    shots: 4,
    size: '6 × 2 in strip',
    category: 'Events',
    badge: 'HALLOWEEN',
    badgeColor: 'bg-blue-500',
    frameBg: '#18181b', // Midnight black
    textColor: '#38bdf8',
    layoutType: 'strip-4',
    isGrid: false,
    headerDeco: null,
    footerDeco: null,
    stickers: []
  },
  {
    id: 'photobooth-io-grid',
    name: 'Photobooth-io Layout',
    shots: 4,
    size: '6 × 4 in strip',
    category: 'Studio',
    badge: 'NEW LAYOUT',
    badgeColor: 'bg-pink-600',
    frameBg: '#fce7f3', // Pastel pink
    textColor: '#f472b6',
    layoutType: 'grid-4',
    isGrid: true,
    headerDeco: null,
    footerDeco: null,
    stickers: []
  },
  {
    id: 'original-strip-3',
    name: 'Original Strip',
    shots: 3,
    size: '6 × 2 in strip',
    category: 'Classic Strips',
    badge: 'POPULAR',
    badgeColor: 'bg-amber-500',
    frameBg: '#ffffff', // Crisp white
    textColor: '#0f172a',
    layoutType: 'strip-3',
    isGrid: false,
    headerDeco: null,
    footerDeco: null,
    stickers: []
  },
  {
    id: 'classic-noir-2',
    name: 'Film Noir Duo',
    shots: 2,
    size: '6 × 2 in strip',
    category: 'Classic Strips',
    badge: 'MINIMAL',
    badgeColor: 'bg-purple-600',
    frameBg: '#090d16', // Matte black
    textColor: '#f8fafc',
    layoutType: 'strip-2',
    isGrid: false,
    headerDeco: null,
    footerDeco: null,
    stickers: []
  },
  {
    id: 'blush-pastel-4',
    name: 'Blush Pastel',
    shots: 4,
    size: '6 × 2 in strip',
    category: 'Filter Booths',
    badge: 'TRENDING',
    badgeColor: 'bg-pink-500',
    frameBg: '#fdf2f8', // Soft blush
    textColor: '#be185d',
    layoutType: 'strip-4',
    isGrid: false,
    headerDeco: null,
    footerDeco: null,
    stickers: []
  }
];

export function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
}
