/**
 * `npm run build:static` replaces VITE_DEPLOYMENT with 'static' (vite.config.ts), so `if(STATIC)` branches
 * for the server disappear from that build. Everywhere else, including tests, this is false.
 */
export const STATIC:boolean=import.meta.env.VITE_DEPLOYMENT==='static';
