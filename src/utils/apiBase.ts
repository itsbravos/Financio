// In the GitHub Pages build there is no same-origin backend, so requests
// go to the separately hosted API (Render). Locally/Render-served builds
// keep using relative paths, since the Express server serves the app itself.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
