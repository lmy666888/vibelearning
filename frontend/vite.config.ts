import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import {practiceHeaders} from './practiceHeaders.ts';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({plugins:[react(),tailwindcss(),practiceHeaders()], server:{port:5173,strictPort:true,proxy:{'/api':{target:(globalThis as unknown as {process?:{env:Record<string,string|undefined>}}).process?.env.LOCAL_MVP_BACKEND_URL??'http://127.0.0.1:8000',changeOrigin:true}}}});
