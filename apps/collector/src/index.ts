// apps/collector/src/index.ts
import Fastify from 'fastify';
import Database from 'better-sqlite3';
import { z } from 'zod';
import { join } from 'path';

const app = Fastify({
  logger: true,
});

// SQLite 데이터베이스 초기화
const dbPath = join(process.cwd(), 'perfkit.db');
const db = new Database(dbPath);

// 테이블 생성
db.exec(`
  CREATE TABLE IF NOT EXISTS metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id TEXT NOT NULL,
    type TEXT NOT NULL,
    name TEXT NOT NULL,
    value REAL,
    meta TEXT,
    timestamp INTEGER NOT NULL,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  );

  CREATE INDEX IF NOT EXISTS idx_service_timestamp ON metrics(service_id, timestamp);
  CREATE INDEX IF NOT EXISTS idx_name_timestamp ON metrics(name, timestamp);
`);

const metricSchema = z.object({
  serviceId: z.string(),
  type: z.enum(['web-vital', 'error', 'performance']),
  name: z.string(),
  value: z.number().optional(),
  meta: z.record(z.any()).optional(),
  timestamp: z.number()
});

const insertMetric = db.prepare(`
  INSERT INTO metrics (service_id, type, name, value, meta, timestamp)
  VALUES (?, ?, ?, ?, ?, ?)
`);

app.post('/collect', async (request, reply) => {
  try {
    const parsed = metricSchema.parse(request.body);

    insertMetric.run(
      parsed.serviceId,
      parsed.type,
      parsed.name,
      parsed.value ?? null,
      parsed.meta ? JSON.stringify(parsed.meta) : null,
      parsed.timestamp
    );

    return { ok: true };
  } catch (error) {
    console.error('Error inserting metric:', error);
    reply.code(400).send({ error: 'Invalid metric data' });
  }
});

// 서비스별 최근 24시간 LCP 평균 조회 API
app.get('/api/metrics/lcp-average', async (request, reply) => {
  try {
    const { serviceId } = request.query as { serviceId?: string };
    const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;

    let query = `
      SELECT 
        service_id,
        AVG(value) as avg_lcp,
        COUNT(*) as count
      FROM metrics
      WHERE name = 'LCP' 
        AND timestamp >= ?
    `;
    
    const params: any[] = [twentyFourHoursAgo];

    if (serviceId) {
      query += ' AND service_id = ?';
      params.push(serviceId);
    }

    query += ' GROUP BY service_id';

    const stmt = db.prepare(query);
    const results = stmt.all(...params) as Array<{
      service_id: string;
      avg_lcp: number;
      count: number;
    }>;

    return { data: results };
  } catch (error) {
    console.error('Error fetching LCP average:', error);
    reply.code(500).send({ error: 'Internal server error' });
  }
});

// CORS 설정
app.addHook('onRequest', async (request, reply) => {
  reply.header('Access-Control-Allow-Origin', '*');
  reply.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  reply.header('Access-Control-Allow-Headers', 'Content-Type');
  
  if (request.method === 'OPTIONS') {
    reply.code(200).send();
  }
});

app.listen({ port: 4000, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Collector server listening at ${address}`);
});