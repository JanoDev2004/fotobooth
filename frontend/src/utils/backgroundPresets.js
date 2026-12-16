/**
 * Background presets for Fotobooth AI Background Effects
 * Supporting: Blur intensities, Solid colors, Curated templates, Transparent, and Custom upload
 */

export const BLUR_PRESETS = [
  { id: 'subtle', label: 'Subtle', amount: 8, desc: 'Soft depth of field' },
  { id: 'balanced', label: 'Studio', amount: 16, desc: 'Portrait f/1.8' },
  { id: 'deep', label: 'Dreamy', amount: 28, desc: 'Deep cinematic bokeh' }
];

export const SOLID_COLOR_PRESETS = [
  { id: 'white', label: 'Studio White', color: '#ffffff', border: '#e2e8f0', isLight: true },
  { id: 'charcoal', label: 'Dark Charcoal', color: '#18181b', border: '#3f3f46', isLight: false },
  { id: 'cream', label: 'Warm Cream', color: '#fef3c7', border: '#fde68a', isLight: true },
  { id: 'pink', label: 'Barbie Pink', color: '#fbcfe8', border: '#f472b6', isLight: true },
  { id: 'mint', label: 'Sage Mint', color: '#bbf7d0', border: '#86efac', isLight: true },
  { id: 'sky', label: 'Sky Blue', color: '#bae6fd', border: '#7dd3fc', isLight: true },
  { id: 'lavender', label: 'Lilac', color: '#e9d5ff', border: '#c084fc', isLight: true },
  { id: 'greenscreen', label: 'Chroma Green', color: '#00ff00', border: '#22c55e', isLight: true }
];

export const BACKGROUND_TEMPLATES = [
  {
    id: 'studio-loft',
    label: 'Studio Loft',
    thumb: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=160&q=70',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1280&q=80',
    category: 'Studio'
  },
  {
    id: 'neon-city',
    label: 'Cyber Neon',
    thumb: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=160&q=70',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1280&q=80',
    category: 'Vibrant'
  },
  {
    id: 'sunset-palms',
    label: 'Sunset Palms',
    thumb: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=160&q=70',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1280&q=80',
    category: 'Nature'
  },
  {
    id: 'pastel-sky',
    label: 'Pastel Sky',
    thumb: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=160&q=70',
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1280&q=80',
    category: 'Aesthetic'
  },
  {
    id: 'cozy-cafe',
    label: 'Cozy Cafe',
    thumb: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=160&q=70',
    url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1280&q=80',
    category: 'Warm'
  },
  {
    id: 'botanical-room',
    label: 'Greenhouse',
    thumb: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=160&q=70',
    url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1280&q=80',
    category: 'Nature'
  },
  {
    id: 'golden-bokeh',
    label: 'Golden Bokeh',
    thumb: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=160&q=70',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1280&q=80',
    category: 'Glamour'
  },
  {
    id: 'crimson-velvet',
    label: 'Crimson Glow',
    thumb: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=160&q=70',
    url: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=1280&q=80',
    category: 'Mood'
  }
];
