import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import { execSync } from 'node:child_process';

// Load environment variables from all possible locations
dotenv.config();
dotenv.config({ path: './backend/.env' });

process.on('uncaughtException', (err) => {
  console.error('[FATAL SERVER ERROR - uncaughtException]:', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('[FATAL SERVER ERROR - unhandledRejection]:', reason);
});

// If the frontend has not been compiled yet, build it automatically
if (!existsSync('./dist/index.html')) {
  console.info('Compiling frontend production bundle (dist)...');
  try {
    execSync('npm run build', { stdio: 'inherit' });
  } catch (err) {
    console.error('Frontend build failed during server startup:', err);
  }
}

// Boot the backend Express server with tsx loader support (without top-level await for LiteSpeed lsnode compatibility)
function startServer() {
  import('tsx')
    .then(() => import('./backend/src/server.ts'))
    .then(() => {
      console.info('AllahDeen server successfully initialized.');
    })
    .catch((err) => {
      console.error('[CRITICAL]: Failed to start backend server:', err);
    });
}

startServer();



