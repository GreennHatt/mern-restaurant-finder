export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// backend origin without /api - needed because local uploads come back as
// relative paths like /uploads/xyz.jpg instead of a full cloudinary url
export const SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const resolveImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${SERVER_ORIGIN}${url}`;
};
