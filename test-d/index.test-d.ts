import { expectType } from 'tsd';
import later from '@breejs/later';
import Bree from '../src';

const bree = new Bree({});

expectType<Bree>(bree);

expectType<Bree['start']>(bree.start);
expectType<Bree['stop']>(bree.stop);
expectType<Bree['run']>(bree.run);
expectType<Bree['add']>(bree.add);
expectType<Bree['remove']>(bree.remove);
expectType<Bree['createWorker']>(bree.createWorker);

const recurrence = later.parse.recur().every(10).second();

const recurrenceBree = new Bree({
  timeout: recurrence,
  jobs: [
    {
      name: 'recurrence',
      timeout: recurrence,
      interval: recurrence,
      cron: recurrence
    }
  ]
});

expectType<Bree>(recurrenceBree);
