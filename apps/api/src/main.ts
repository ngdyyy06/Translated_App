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
} catch (error) {
  const message = error instanceof Error && /^Invalid configuration: [A-Z_]+$/.test(error.message)
    ? error.message : 'API startup failed. Check environment configuration, database availability and port.';
  console.error(message);
  process.exitCode = 1;
}
