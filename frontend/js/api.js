const API_BASE = window.location.origin.includes('localhost')
  ? (window.MIAUDOTE_API || `${window.location.protocol}//${window.location.hostname}:3000`)
  : window.location.origin;

async function fetchApi(path, options = {}) {
  try {
    const rel = await fetch(path, options);
    if (rel && rel.ok) return rel;
  } catch (_err) {
    // tenta API_BASE
  }
  return fetch(`${API_BASE}${path}`, options);
}
