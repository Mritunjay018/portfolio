// Files uploaded in the admin panel are previewed instantly via blob URLs
// until the next Vercel deploy makes them available at their real path.
const previews = new Map();

export function registerPreview(path, file) {
  previews.set(path, URL.createObjectURL(file));
}

export function asset(url) {
  if (!url) return '';
  return previews.get(url) || url;
}

export function isPdf(url, type) {
  return type === 'pdf' || /\.pdf($|\?)/i.test(url || '');
}
