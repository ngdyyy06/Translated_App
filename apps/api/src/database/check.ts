import source from './data-source.js';
import { probeDatabase } from './probe.js';

try {
  await source.initialize();
  await probeDatabase(source);
  console.log('PostgreSQL connection and UTF-8: OK');
} catch {
  console.error('PostgreSQL check failed. Check DATABASE_URL, server availability and TLS settings.');
  process.exitCode = 1;
} finally {
  if (source.isInitialized) await source.destroy();
}
