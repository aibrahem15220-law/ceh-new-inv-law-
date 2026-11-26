import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          // Strip unreferenced chat attachment uploads from production dist
          const distUploads = path.resolve(distDir, 'assets/aistudio');
          if (fs.existsSync(distUploads)) {
            fs.rmSync(distUploads, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'serve-private-tutorial-video',
        apply: 'serve',
        configureServer(server) {
          const tutorialPath = path.resolve(
            __dirname,
            '.aistudio/artifacts/brain/c512f1c1-e02e-4ca2-90df-ff28bea9cd79/ceh-law-159-tutorial-voice.mp4'
          );
          server.middlewares.use((req, res, next) => {
            const urlPath = (req.url || '').split('?')[0];
            if (urlPath !== '/download-tutorial.mp4' && urlPath !== '/watch-tutorial.mp4') {
              return next();
            }
            if (!fs.existsSync(tutorialPath)) {
              res.statusCode = 404;
              res.end('Tutorial video not found');
              return;
            }
            const stat = fs.statSync(tutorialPath);
            const total = stat.size;
            const range = req.headers.range;
            const isDownload = urlPath === '/download-tutorial.mp4';

            res.setHeader('Content-Type', 'video/mp4');
            res.setHeader('Accept-Ranges', 'bytes');
            if (isDownload) {
              res.setHeader(
                'Content-Disposition',
                'attachment; filename="CEH-Law-159-Tutorial-Arabic-Voice.mp4"'
              );
            }

            if (range && !isDownload) {
              const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
              if (!match || (match[1] === '' && match[2] === '')) {
                res.statusCode = 416;
                res.setHeader('Content-Range', `bytes */${total}`);
                res.end();
                return;
              }
              const start = match[1] === '' ? Math.max(0, total - Number(match[2])) : Number(match[1]);
              const end = match[2] === '' ? total - 1 : Math.min(total - 1, Number(match[2]));
              if (
                !Number.isSafeInteger(start) ||
                !Number.isSafeInteger(end) ||
                start < 0 ||
                start >= total ||
                end < start
              ) {
                res.statusCode = 416;
                res.setHeader('Content-Range', `bytes */${total}`);
                res.end();
                return;
              }
              res.statusCode = 206;
              res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
              res.setHeader('Content-Length', String(end - start + 1));
              const stream = fs.createReadStream(tutorialPath, {start, end});
              stream.on('error', () => {
                if (!res.headersSent) res.statusCode = 500;
                res.end();
              });
              stream.pipe(res);
              return;
            }

            res.statusCode = 200;
            res.setHeader('Content-Length', String(total));
            const stream = fs.createReadStream(tutorialPath);
            stream.on('error', () => {
              if (!res.headersSent) res.statusCode = 500;
              res.end();
            });
            stream.pipe(res);
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
