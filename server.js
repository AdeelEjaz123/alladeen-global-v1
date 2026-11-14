import { existsSync } from 'node:fs';
import { execSync } from 'node:child_process';

// If the frontend has not been compiled yet, build it automatically
if (!existsSync('./dist/index.html')) {
  console.info('Compiling frontend production bundle (dist)...');
  execSync('npm run build', { stdio: 'inherit' });
}

// Boot the backend Express server with tsx loader support
await import('tsx');
await import('./backend/src/server.ts');

