import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { config } from './config.ts';
import { openDb, seed } from './db.ts';

const db = openDb(config.dbPath);
if (config.dbPath === ':memory:') seed(db);

serve({ fetch: createApp(db).fetch, port: config.port }, (info) => {
  console.log(`Bibliothek-API läuft auf http://localhost:${info.port}`);
});
