import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

async function replitDevelopmentPlugins(enabled: boolean) {
  if (!enabled) {
    return [];
  }

  const [runtimeErrorOverlay, cartographer, devBanner] = await Promise.all([
    import('@replit/vite-plugin-runtime-error-modal'),
    import('@replit/vite-plugin-cartographer'),
    import('@replit/vite-plugin-dev-banner'),
  ]);

  return [
    runtimeErrorOverlay.default(),
    cartographer.cartographer({
      root: path.resolve(import.meta.dirname, '..'),
    }),
    devBanner.devBanner(),
  ];
}

export default defineConfig(async ({ command, mode }) => {
  const rawPort = process.env.PORT;
  const parsedPort = rawPort === undefined ? 5173 : Number(rawPort);

  if (
    command === 'serve' &&
    (!Number.isInteger(parsedPort) || parsedPort <= 0 || parsedPort > 65535)
  ) {
    throw new Error(`Invalid PORT value: "${rawPort}"`);
  }
  const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535
    ? parsedPort
    : 5173;
  const isReplitDevelopment =
    command === 'serve' &&
    mode === 'development' &&
    process.env.NODE_ENV !== 'production' &&
    process.env.REPL_ID !== undefined;

  return {
    base: process.env.BASE_PATH?.trim() || '/',
    plugins: [
      react(),
      tailwindcss({ optimize: false }),
      ...(await replitDevelopmentPlugins(isReplitDevelopment)),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, 'src'),
        '@assets': path.resolve(
          import.meta.dirname,
          '..',
          '..',
          'attached_assets',
        ),
      },
      dedupe: ['react', 'react-dom'],
    },
    root: path.resolve(import.meta.dirname),
    build: {
      outDir: path.resolve(import.meta.dirname, 'dist/public'),
      emptyOutDir: true,
    },
    server: {
      port,
      strictPort: true,
      host: '0.0.0.0',
      allowedHosts: true,
      fs: {
        strict: true,
      },
    },
    preview: {
      port: rawPort === undefined ? 4173 : port,
      host: '0.0.0.0',
      allowedHosts: true,
    },
  };
});
