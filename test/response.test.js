import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

test('distinguish missing provider fields from a valid empty result', async t => {
  for (const empty of [false, true]) {
    const client = new Client({ name: 'test', version: '1' });
    t.after(() => client.close());
    await client.connect(new StdioClientTransport({
      command: process.execPath,
      args: ['--import', './fixtures/response.js', 'build/index.js'],
      env: empty ? { EMPTY: 'yes' } : {},
    }));
    const name = 'opentargets_info';
    const result = await client.callTool({ name, arguments: { method: 'get_target_disease_associations', targetId: 'TEST' } });
    assert.equal(Boolean(result.isError), !empty);
    if (!empty) continue;
    const page = await client.callTool({ name, arguments: {
      method: 'get_target_disease_associations', targetId: 'PAGED', minScore: 0.5, size: 1,
    } });
    const data = JSON.parse(page.content[0].text);
    assert.equal(data.pagination.scanned, 101);
    assert.equal(data.pagination.partial, false);
    const long = await client.callTool({ name, arguments: {
      method: 'get_target_disease_associations', targetId: 'LONG', minScore: 0.99, size: 25,
    } });
    const { pagination } = JSON.parse(long.content[0].text);
    assert.equal(pagination.partial, true);
    assert.equal(pagination.scanned, 600);
    assert.equal(data.data.target.associatedDiseases.rows[0].disease.id, 'match');
  }
});
