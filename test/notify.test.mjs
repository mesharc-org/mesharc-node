import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MeshArc } from '../dist/index.js';

/** A fetch that answers from a script of responses and records what it was asked. */
function client(script) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url: new URL(String(url)), method: init.method, body: init.body ? JSON.parse(init.body) : undefined });
    const next = script.shift();
    if (!next) throw new Error(`unexpected request ${init.method} ${url}`);
    const { status = 200, body = {} } = next;
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  };
  return { arc: new MeshArc('mesharc_test', { fetch, maxRetries: 0 }), calls };
}

const tell = [{ channel: 'inapp', on: 'every' }, { channel: 'ch_slack', on: 'agent' }];

test('notifyChannels GETs the channels and the workspace default', async () => {
  const listed = { channels: [{ id: 'inapp', kind: 'inapp', name: 'In-app' }], default: [{ channel: 'inapp', on: 'every' }] };
  const { arc, calls } = client([{ body: listed }]);
  assert.deepEqual(await arc.notifyChannels(), listed);
  assert.deepEqual([calls[0].method, calls[0].url.pathname], ['GET', '/api/v1/notify/channels']);
});

test('an agent run and its follow-up send notify only when given; [] is sent as is', async () => {
  const run = { body: { id: 'r1', status: 'completed' } };
  const { arc, calls } = client([run, run, { body: { id: 'r2', status: 'queued' } }, { body: { id: 'r3', status: 'queued' } }]);
  await arc.agent('p');
  const first = await arc.agent('p', { notify: tell });
  await first.followUp('more', { notify: [] });
  await first.followUp('again');
  assert.deepEqual(calls[0].body, { prompt: 'p' });
  assert.deepEqual(calls[1].body, { prompt: 'p', notify: tell });
  assert.equal(calls[2].url.pathname, '/api/v1/agent/r1/follow-up');
  assert.deepEqual(calls[2].body, { prompt: 'more', notify: [] });
  assert.deepEqual(calls[3].body, { prompt: 'again' });
});

test('a table run, a monitor and a project carry notify; a monitor update replaces it', async () => {
  const { arc, calls } = client([{ body: { id: 'b1', status: 'queued' } }, { body: { id: 'm1' } }, { body: { id: 'm1' } },
    { body: { id: 'p1' } }, { body: { id: 'p2' } }]);
  await arc.agentBatches.start('about {{co}}', { csv: 'co\nAcme\n', maxCreditsPerRow: 10, notify: tell });
  await arc.monitors.create('agent', { prompt: 'find it' }, 'daily', { notify: tell });
  await arc.monitors.update('m1', { notify: [] });
  await arc.projects.create('https://a.test/', { notify: [{ channel: 'email', on: 'failure' }] });
  await arc.projects.create('https://b.test/');
  assert.deepEqual(calls[0].body.notify, tell);
  assert.deepEqual(calls[1].body, { kind: 'agent', request: { prompt: 'find it' }, schedule: 'daily', notify: tell });
  assert.deepEqual([calls[2].method, calls[2].body], ['PATCH', { notify: [] }]);
  assert.deepEqual(calls[3].body.notify, [{ channel: 'email', on: 'failure' }]);
  assert.ok(!('notify' in calls[4].body), 'left out, the workspace default applies');
});
