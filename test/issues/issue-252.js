const path = require('node:path');
const { once } = require('node:events');
const test = require('ava');
const Bree = require('../../src');

const root = path.join(__dirname, '../jobs');

test('logger is not called with undefined metadata', async (t) => {
  const calls = [];
  const logger = {
    info: (...args) => calls.push(args),
    warn: (...args) => calls.push(args),
    error: (...args) => calls.push(args)
  };

  const bree = new Bree({
    root,
    jobs: ['basic'],
    logger
  });

  await bree.run('basic');
  await once(bree.workers.get('basic'), 'exit');

  t.true(calls.length > 0);
  for (const args of calls) {
    t.false(args.includes(undefined));
  }

  t.true(
    calls.some(([message]) => message === 'Worker for job "basic" online')
  );
  t.true(
    calls.some(
      ([message]) => message === 'Worker for job "basic" exited with code 0'
    )
  );
});

test('logger still receives metadata when outputWorkerMetadata is enabled', async (t) => {
  const calls = [];
  const logger = {
    info: (...args) => calls.push(args),
    warn: (...args) => calls.push(args),
    error: (...args) => calls.push(args)
  };

  const bree = new Bree({
    root,
    jobs: ['basic'],
    logger,
    outputWorkerMetadata: true
  });

  await bree.run('basic');
  await once(bree.workers.get('basic'), 'online');

  const online = calls.find(
    ([message]) => message === 'Worker for job "basic" online'
  );
  t.truthy(online);
  t.is(typeof online[1].worker, 'object');

  await once(bree.workers.get('basic'), 'exit');
});

test('log helper stays bound when destructured', (t) => {
  const calls = [];
  const bree = new Bree({
    root,
    jobs: ['basic'],
    logger: {
      info: (...args) => calls.push(args),
      warn() {},
      error() {}
    }
  });

  const { log } = bree;
  log('info', 'hello');
  t.deepEqual(calls, [['hello']]);
});
