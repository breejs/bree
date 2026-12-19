/* global parentPort, workerData */
const test = require('ava');
const Bree = require('../../src');

function collector() {
  if (parentPort) parentPort.postMessage(workerData);
}

test('function job can access workerData and parentPort', async (t) => {
  const messages = [];
  const bree = new Bree({
    root: false,
    logger: false,
    jobs: [
      {
        name: 'collector',
        path: collector,
        worker: { workerData: { datasource: 'example' } }
      }
    ],
    workerMessageHandler: ({ message }) => messages.push(message)
  });

  await bree.run('collector');
  await new Promise((resolve) => {
    bree.workers.get('collector').once('exit', resolve);
  });

  t.is(messages.length, 1);
  t.is(messages[0].datasource, 'example');
});

test('bare function job can access parentPort', async (t) => {
  const messages = [];
  function announcer() {
    if (parentPort) parentPort.postMessage('ready');
  }

  const bree = new Bree({
    root: false,
    logger: false,
    jobs: [announcer],
    workerMessageHandler: ({ message }) => messages.push(message)
  });

  await bree.run('announcer');
  await new Promise((resolve) => {
    bree.workers.get('announcer').once('exit', resolve);
  });

  t.deepEqual(messages, ['ready']);
});
