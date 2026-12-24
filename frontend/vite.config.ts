import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import {practiceHeaders} from './practiceHeaders.ts';
import tailwindcss from '@tailwindcss/vite';
import {staticSite} from './static/pages.ts';
const env=(globalThis as unknown as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
// `--mode static` is the build without a server (npm run build:static); every other mode is the full site.
export default defineConfig(({mode})=>({...(mode==='static'?{define:{'import.meta.env.VITE_DEPLOYMENT':'"static"'},build:{outDir:'dist-static'}}:{}),plugins:[react(),tailwindcss(),practiceHeaders(),...(mode==='static'?[staticSite(env.STATIC_SITE_URL)]:[])], server:{port:5173,strictPort:true,proxy:{'/api/developer/ml-lab':{target:(globalThis as unknown as {process?:{env:Record<string,string|undefined>}}).process?.env.ML_LAB_BACKEND_URL??'http://127.0.0.1:8012',changeOrigin:true},'/api':{target:(globalThis as unknown as {process?:{env:Record<string,string|undefined>}}).process?.env.LOCAL_MVP_BACKEND_URL??'http://127.0.0.1:8000',changeOrigin:true}}}}));
