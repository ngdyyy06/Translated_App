export interface Queryable {
  query(sql: string): Promise<unknown>;
}

export async function probeDatabase(database: Queryable): Promise<void> {
  const rows = await database.query("SELECT 1 AS ready, current_setting('server_encoding') AS encoding");
  if (!Array.isArray(rows) || rows[0]?.ready !== 1 || rows[0]?.encoding !== 'UTF8') {
    throw new Error('Database readiness failed');
  }
}
