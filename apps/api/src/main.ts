import { createApplication } from './application.js';
import { loadEnvironment } from './config/load-environment.js';

try {
  const config = loadEnvironment();
  const app = await createApplication(config);
  app.enableShutdownHooks();
  try {
    await app.listen(config.port, config.host);
  } catch {
    await app.close();
    throw new Error('Startup failed');
  }
} catch {
  console.error('API startup failed. Check environment configuration, database availability and port.');
  process.exitCode = 1;
}
