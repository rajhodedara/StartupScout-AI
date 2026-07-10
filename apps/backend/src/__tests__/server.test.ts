import { describe, it, expect, vi } from 'vitest';
import { fastify } from '../index.js';

// Mock the IngestionJob so it doesn't actually scrape or call Gemini during the test
vi.mock('../collection/IngestionJob.js', () => {
  return {
    IngestionJob: class {
      async run() { return undefined; }
    }
  };
});

vi.mock('db', () => ({
  prisma: {}
}));

describe('Fastify API Routes', () => {
  it('should trigger the pipeline via POST /api/run-pipeline', async () => {
    const response = await fastify.inject({
      method: 'POST',
      url: '/api/run-pipeline'
    });

    expect(response.statusCode).toBe(200);
    expect(JSON.parse(response.payload)).toEqual({
      success: true,
      message: 'Pipeline started in background.'
    });
  });
});
