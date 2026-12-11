// Counts visits from known crawlers per day. A user agent can be faked, so read it as a signal.
type D1 = import('@cloudflare/workers-types').D1Database;
let ready: Promise<unknown> | undefined;

const table = (db: D1) =>
  (ready ??= db.prepare('CREATE TABLE IF NOT EXISTS kit_bot_hits (day TEXT, bot TEXT, path TEXT, hits INTEGER, PRIMARY KEY (day, bot, path))').run()
    .catch((error) => { ready = undefined; throw error; }));

export async function recordHit(db: D1, bot: string, path: string) {
  await table(db);
  await db.prepare('INSERT INTO kit_bot_hits VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, bot, path) DO UPDATE SET hits = hits + 1')
    .bind(new Date().toISOString().slice(0, 10), bot, path.slice(0, 200)).run();
}

export async function readHits(db: D1, days = 30) {
  await table(db);
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  await db.prepare('DELETE FROM kit_bot_hits WHERE day < ?1').bind(new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 10)).run();
  const { results } = await db
    .prepare('SELECT bot, SUM(hits) AS hits, MAX(day) AS last, COUNT(DISTINCT path) AS pages FROM kit_bot_hits WHERE day >= ?1 GROUP BY bot ORDER BY hits DESC')
    .bind(since).all<{ bot: string; hits: number; last: string; pages: number }>();
  return results;
}
