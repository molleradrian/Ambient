process.on('uncaughtException', (err) => {
  console.error('[FATAL UNCAUGHT]', err.stack || err);
});
process.on('unhandledRejection', (reason) => {
  console.error('[FATAL REJECTION]', reason);
});
require('./dist/server.cjs');
