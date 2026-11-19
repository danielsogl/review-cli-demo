import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { config } from './config.ts';
import { openDb, seed } from './db.ts';
import { consoleNotifier, httpNotifier } from './notifier.ts';

const db = openDb(config.dbPath);
if (config.dbPath === ':memory:') seed(db);

const notifier = config.mailServiceUrl ? httpNotifier(config.mailServiceUrl) : consoleNotifier;

serve({ fetch: createApp(db, notifier).fetch, port: config.port }, (info) => {
  console.log(`Bibliothek-API läuft auf http://localhost:${info.port}`);
});
