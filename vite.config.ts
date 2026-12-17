import path from 'path';
import { pathToFileURL } from 'url';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function localVercelApiPlugin(): Plugin {
    return {
      name: 'local-vercel-api',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url || '/', 'http://localhost');
          const match = url.pathname.match(/^\/api\/horoscopes\/([^/]+)$/);
          if (!match) return next();

          try {
            const query: Record<string, string> = { date: decodeURIComponent(match[1]) };
            url.searchParams.forEach((value, key) => {
              query[key] = value;
            });

            const vercelReq = Object.assign(req, { query });
            const vercelRes = Object.assign(res, {
              status(code: number) {
                res.statusCode = code;
                return vercelRes;
              },
              json(body: unknown) {
                if (!res.headersSent) {
                  res.setHeader('Content-Type', 'application/json; charset=utf-8');
                }
                res.end(JSON.stringify(body));
                return vercelRes;
              },
            });

            const handlerUrl = pathToFileURL(path.resolve(__dirname, 'api/horoscopes/[date].js')).href;
            const mod = await import(handlerUrl);
            await mod.default(vercelReq, vercelRes);
          } catch (error) {
            console.error('❌ Errore middleware API locale:', error);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
            }
            res.end(JSON.stringify({ error: 'Local API Error', details: error instanceof Error ? error.message : String(error) }));
          }
        });
      },
    };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), localVercelApiPlugin()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
