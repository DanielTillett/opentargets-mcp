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

test('disease associations and summaries page and filter like target associations', async t => {
  const client = new Client({ name: 'test', version: '1' });
  t.after(() => client.close());
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: ['--import', './fixtures/response.js', 'build/index.js'],
    env: {},
  }));
  const call = (method, args) => client.callTool({ name: 'opentargets_info', arguments: { method, ...args } });

  for (const method of ['get_target_disease_associations', 'get_disease_targets_summary']) {
    const read = async args => JSON.parse((await call(method, args)).content[0].text);
    const paged = await read({ diseaseId: 'PAGED', minScore: 0.5, size: 1 });
    assert.deepEqual(paged.pagination,
      { requested: 1, returned: 1, total: 101, scanned: 101, partial: false, filtered: 1 });
    const long = await read({ diseaseId: 'LONG', minScore: 0.99, size: 25 });
    assert.deepEqual(long.pagination,
      { requested: 25, returned: 0, total: 12000, scanned: 600, partial: true, filtered: 0 });
    assert.equal((await read({ diseaseId: 'EMPTY' })).pagination.total, 0);
    for (const diseaseId of ['MISSING', 'CUT']) {
      const failed = await call(method, { diseaseId, size: 150 });
      assert.equal(failed.isError, true);
      assert.match(failed.content[0].text, /Missing or incomplete Open Targets associations/);
    }
  }

  const associations = JSON.parse((await call('get_target_disease_associations',
    { diseaseId: 'PAGED', minScore: 0.5, size: 1 })).content[0].text);
  assert.deepEqual(associations.data.disease, {
    id: 'PAGED', name: 'Disease PAGED', associatedTargets: { count: 101, rows: [
      { target: { id: 'match', approvedSymbol: 'Smatch', approvedName: 'Name match' }, score: 0.9 },
    ] },
  });
  const summary = JSON.parse((await call('get_disease_targets_summary',
    { diseaseId: 'PAGED', minScore: 0.5, size: 1 })).content[0].text);
  assert.equal(summary.diseaseName, 'Disease PAGED');
  assert.equal(summary.totalTargets, 101);
  assert.deepEqual(summary.targets,
    [{ targetId: 'match', targetSymbol: 'Smatch', targetName: 'Name match', associationScore: 0.9 }]);
});
