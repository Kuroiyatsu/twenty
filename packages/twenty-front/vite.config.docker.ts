/* eslint-disable no-console */
import { lingui } from '@lingui/vite-plugin';
import { isNonEmptyString } from '@sniptt/guards';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, loadEnv, PluginOption, searchForWorkspaceRoot } from 'vite';
import checker from 'vite-plugin-checker';
import svgr from 'vite-plugin-svgr';
import tsconfigPaths from 'vite-tsconfig-paths';
type Checkers = Parameters<typeof checker>[0];

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, __dirname, '');

  const {
    REACT_APP_SERVER_BASE_URL,
    VITE_BUILD_SOURCEMAP,
    VITE_DISABLE_TYPESCRIPT_CHECKER,
    VITE_DISABLE_ESLINT_CHECKER,
    VITE_HOST,
    SSL_CERT_PATH,
    SSL_KEY_PATH,
    REACT_APP_PORT,
    IS_DEBUG_MODE,
  } = env;

  const port = isNonEmptyString(REACT_APP_PORT)
    ? parseInt(REACT_APP_PORT)
    : 3001;

  const isBuildCommand = command === 'build';

  const tsConfigPath = isBuildCommand
    ? path.resolve(__dirname, './tsconfig.build.json')
    : path.resolve(__dirname, './tsconfig.dev.json');


  const CHUNK_SIZE_WARNING_LIMIT = 1024 * 1024; // 1MB
  // Please don't increase this limit for main index chunk
  // If it gets too big then find modules in the code base
  // that can be loaded lazily, there are more!
  const MAIN_CHUNK_SIZE_LIMIT = 4.7 * 1024 * 1024; // 4.7MB for main index chunk
  const OTHER_CHUNK_SIZE_LIMIT = 5 * 1024 * 1024; // 5MB for other chunks

  const checkers: Checkers = {
    overlay: false,
  };

  if (VITE_DISABLE_TYPESCRIPT_CHECKER === 'true') {
    console.log(
      `VITE_DISABLE_TYPESCRIPT_CHECKER: ${VITE_DISABLE_TYPESCRIPT_CHECKER}`,
    );
  }

  if (VITE_DISABLE_ESLINT_CHECKER === 'true') {
    console.log(`VITE_DISABLE_ESLINT_CHECKER: ${VITE_DISABLE_ESLINT_CHECKER}`);
  }

  if (VITE_BUILD_SOURCEMAP === 'true') {
    console.log(`VITE_BUILD_SOURCEMAP: ${VITE_BUILD_SOURCEMAP}`);
  }

  if (VITE_DISABLE_TYPESCRIPT_CHECKER !== 'true') {
    checkers['typescript'] = {
      tsconfigPath: tsConfigPath,
    };
  }

  if (VITE_DISABLE_ESLINT_CHECKER !== 'true') {
    checkers['eslint'] = {
      lintCommand:
        // Appended to packages/twenty-front/.eslintrc.cjs
        'eslint ../../packages/twenty-front --report-unused-disable-directives --max-warnings 0 --config .eslintrc.cjs',
    };
  }

  return {
    root: __dirname,
    cacheDir: '../../node_modules/.vite/packages/twenty-front',

    server: {
      port: port,
      ...(VITE_HOST ? { host: VITE_HOST } : {}),
      ...(SSL_KEY_PATH && SSL_CERT_PATH
        ? {
            protocol: 'https',
            https: {
              key: fs.readFileSync(env.SSL_KEY_PATH),
              cert: fs.readFileSync(env.SSL_CERT_PATH),
            },
          }
        : {
            protocol: 'http',
          }),
      fs: {
        allow: [
          searchForWorkspaceRoot(process.cwd()),
          '**/@blocknote/core/src/fonts/**',
        ],
      },
    },

    plugins: [
      // Use regular react plugin instead of react-swc to avoid SWC plugin issues in Docker
      react({
        jsxImportSource: '@emotion/react',
        babel: {
          plugins: [
            // Use Babel plugin instead of SWC plugin for lingui
            ['@lingui/babel-plugin-extract-messages', {}],
          ],
        },
      }),
      tsconfigPaths({
        projects: ['tsconfig.json'],
      }),
      svgr(),
      lingui({
        configPath: path.resolve(__dirname, './lingui.config.ts'),
      }),
      checker(checkers),
      // Disable wyw-in-js for Docker builds to avoid SWC issues
      // wyw({
      //   include: [
      //     '**/CurrencyDisplay.tsx',
      //     '**/EllipsisDisplay.tsx',
      //     '**/ContactLink.tsx',
      //     '**/BooleanDisplay.tsx',
      //     '**/LinksDisplay.tsx',
      //     '**/RoundedLink.tsx',
      //     '**/OverflowingTextWithTooltip.tsx',
      //     '**/Chip.tsx',
      //     '**/Tag.tsx',
      //     '**/MultiSelectFieldDisplay.tsx',
      //     '**/RatingInput.tsx',
      //     '**/RecordTableCellContainer.tsx',
      //     '**/RecordTableCellDisplayContainer.tsx',
      //     '**/Avatar.tsx',
      //     '**/RecordTableBodyDroppable.tsx',
      //     '**/RecordTableCellBaseContainer.tsx',
      //     '**/RecordTableCellTd.tsx',
      //     '**/RecordTableTd.tsx',
      //     '**/RecordTableHeaderDragDropColumn.tsx',
      //     '**/ActorDisplay.tsx',
      //     '**/BooleanDisplay.tsx',
      //     '**/CurrencyDisplay.tsx',
      //     '**/TextDisplay.tsx',
      //     '**/EllipsisDisplay.tsx',
      //     '**/AvatarChip.tsx',
      //     '**/URLDisplay.tsx',
      //     '**/EmailsDisplay.tsx',
      //     '**/PhonesDisplay.tsx',
      //     '**/MultiSelectDisplay.tsx',
      //   ],
      //   babelOptions: {
      //     presets: ['@babel/preset-typescript', '@babel/preset-react'],
      //   },
      // }),
      visualizer({
        open: false, // Don't auto-open in Docker
        gzipSize: true,
        brotliSize: true,
        filename: 'dist/stats.html',
      }) as PluginOption,
    ],

    optimizeDeps: {
      exclude: [
        '../../node_modules/.vite',
        '../../node_modules/.cache',
        '../../node_modules/twenty-ui',
      ],
    },

    build: {
      minify: 'esbuild',
      outDir: 'build',
      sourcemap: VITE_BUILD_SOURCEMAP === 'true',
      rollupOptions: {
        onwarn(warning, warn) {
          // Suppress "Module level directives cause errors when bundled" warnings
          if (
            warning.code === 'MODULE_LEVEL_DIRECTIVE' &&
            warning.message.includes('"use client"')
          ) {
            return;
          }
          warn(warning);
        },
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            emotion: ['@emotion/react', '@emotion/styled'],
          },
        },
      },
      chunkSizeWarningLimit: CHUNK_SIZE_WARNING_LIMIT,
    },

    preview: {
      port: port,
    },

    define: {
      'process.env': {},
    },

    esbuild: {
      // Ensure JSX is handled properly
      jsxFactory: 'React.createElement',
      jsxFragment: 'React.Fragment',
    },
  };
});
