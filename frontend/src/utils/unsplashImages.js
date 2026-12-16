/**
 * Unsplash Image Management Utility
 * Centralized repository and resolver for local downloaded Unsplash images
 * stored in `/unplash image/`.
 */

// Local downloaded Unsplash assets located in `public/unplash image/`
export const LOCAL_UNSPLASH_IMAGES = {
  girl1: '/unplash image/photo-1534528741775-53994a69daeb.avif',
  girl2: '/unplash image/photo-1517841905240-472988babdf9.avif',
  girl3: '/unplash image/photo-1524504388940-b1c1722653e1.avif',
  friends: '/unplash image/photo-1539571696357-5a69c17a67c6.avif',
};

// ID to local path lookup for auto-detection
const ID_TO_LOCAL_PATH = {
  '1534528741775-53994a69daeb': '/unplash image/photo-1534528741775-53994a69daeb.avif',
  '1517841905240-472988babdf9': '/unplash image/photo-1517841905240-472988babdf9.avif',
  '1524504388940-b1c1722653e1': '/unplash image/photo-1524504388940-b1c1722653e1.avif',
  '1539571696357-5a69c17a67c6': '/unplash image/photo-1539571696357-5a69c17a67c6.avif',
};

// Curated aesthetic photos dictionary (preferring local files, falling back gracefully)
export const UNSPLASH_PHOTOS = {
  girl1: LOCAL_UNSPLASH_IMAGES.girl1,
  girl2: LOCAL_UNSPLASH_IMAGES.girl2,
  girl3: LOCAL_UNSPLASH_IMAGES.girl3,
  friends: LOCAL_UNSPLASH_IMAGES.friends,
  smile: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
  couple: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80',
  dog1: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80',
  dog2: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=400&q=80',
  box1: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80',
  petals: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=400&q=80',
  coffee: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=400&q=80',
  mirrorSelfie: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=80',
};

/**
 * Resolves an Unsplash image key, URL, or ID to its local downloaded asset
 * @param {string} keyOrUrl - Either a friendly key (e.g. 'girl1'), a photo ID, or an Unsplash URL
 * @returns {string} - Local asset path or original URL
 */
export function getUnsplashImage(keyOrUrl) {
  if (!keyOrUrl) return LOCAL_UNSPLASH_IMAGES.girl1;

  // 1. Direct match on key (e.g. 'girl1')
  if (UNSPLASH_PHOTOS[keyOrUrl]) {
    return UNSPLASH_PHOTOS[keyOrUrl];
  }

  // 2. Check if keyOrUrl matches or contains any known downloaded photo ID
  for (const [id, localPath] of Object.entries(ID_TO_LOCAL_PATH)) {
    if (keyOrUrl.includes(id)) {
      return localPath;
    }
  }

  // 3. Fallback to provided URL or default
  return keyOrUrl;
}

/**
 * Convenience helper to return an array of sample photo URLs for photostrip mockups
 * @param {number} count - Number of photos requested (defaults to 4)
 * @returns {string[]}
 */
export function getSamplePhotoStrip(count = 4) {
  const defaultList = [
    LOCAL_UNSPLASH_IMAGES.girl1,
    LOCAL_UNSPLASH_IMAGES.girl2,
    LOCAL_UNSPLASH_IMAGES.girl3,
    LOCAL_UNSPLASH_IMAGES.friends,
  ];

  if (count <= defaultList.length) {
    return defaultList.slice(0, count);
  }

  return [
    ...defaultList,
    UNSPLASH_PHOTOS.smile,
    UNSPLASH_PHOTOS.couple,
  ].slice(0, count);
}

export default getUnsplashImage;
