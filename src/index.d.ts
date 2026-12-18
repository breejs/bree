// Definitions by: Taylor Schley <https://github.com/shadowgate15>

import { EventEmitter } from 'node:events';
import { type WorkerOptions, type Worker } from 'node:worker_threads';
import { type Timeout, type Interval } from 'safe-timers';
import { type ScheduleData } from '@breejs/later';

export = Bree;

type AsyncFunction<A extends any[], O> = (...args: A) => Promise<O>;
type Mutable<T> = { -readonly [P in keyof T]: T[P] };

declare class Bree extends EventEmitter {
  config: Bree.BreeConfigs;

  closeWorkerAfterMs: Map<string, Timeout>;
  workers: Map<string, Worker>;
  timeouts: Map<string, Timeout>;
  intervals: Map<string, Interval>;
  intervalAfterCompletionJobs: Set<string>;

  isSchedule: (value: any) => boolean;
  getWorkerMetadata: (
    name: string,
    meta?: Record<string, unknown>
  ) => Record<string, unknown>;

  run: AsyncFunction<[name?: string], void>;
  start: AsyncFunction<[name?: string], void>;
  stop: AsyncFunction<[name?: string], void>;
  add: AsyncFunction<
    [
      jobs:
        | string
        | (() => void)
        | Bree.JobOptions
        | Array<string | (() => void) | Bree.JobOptions>
    ],
    void
  >;

  remove: AsyncFunction<[name?: string], void>;

  removeSafeTimer: (type: string, name: string) => void;

  validateJob: AsyncFunction<
    [
      job: string | (() => void) | Bree.JobOptions,
      i: number,
      names: string[],
      config: Bree.BreeOptions
    ],
    void
  >;

  getName: (job: string | Record<string, unknown> | (() => void)) => string;

  getHumanToMs: (_value: string) => number;
  parseValue: (
    value: boolean | string | number | Record<string, unknown>
  ) => number | boolean | Record<string, unknown>;

  createWorker: (filename: string, options: Partial<WorkerOptions>) => Worker;

  handleJobCompletion: (name: string) => void;

  setJobInterval: (job: Bree.Job) => void;

  // init: Promise() => void;
  // _init: boolean;

  constructor(config?: Bree.BreeOptions);
}

declare namespace Bree {
  type Job = {
    name: string;
    path: string | (() => void);
    timeout: number | string | false;
    interval: number | string | ScheduleData;
    intervalAfterCompletion?: boolean;
    date?: Date;
    cron?: string;
    hasSeconds?: boolean;
    cronValidate?: Record<string, unknown>;
    closeWorkerAfterMs?: number;
    worker?: Partial<WorkerOptions>;
    outputWorkerMetadata?: boolean;
    timezone?: string;
  };

  type JobOptions = Required<Pick<Job, 'name'>> & Partial<Omit<Job, 'name'>>;

  type WorkerMetadata = Mutable<Pick<Worker, 'resourceLimits' | 'threadId'>> & {
    isMainThread: boolean;
  };

  type HandlerData = {
    name: string;
    worker?: WorkerMetadata;
  };
  type ErrorHandlerData = HandlerData & {
    err: unknown;
  };
  type MessageHandlerData = HandlerData & {
    message: unknown;
  };

  type BreeConfigs = {
    logger: BreeLogger | boolean;
    root: string | boolean;
    silenceRootCheckError: boolean;
    doRootCheck: boolean;
    removeCompleted: boolean;
    timeout: number | boolean;
    interval: number;
    intervalAfterCompletion: boolean;
    timezone: string;
    jobs: Job[];
    hasSeconds: boolean;
    cronValidate: Record<string, unknown>;
    closeWorkerAfterMs: number;
    defaultRootIndex: string;
    defaultExtension: string;
    acceptedExtensions: string[];
    worker: WorkerOptions;
    errorHandler?: (error: unknown, data: ErrorHandlerData) => void;
    workerMessageHandler?: (data: MessageHandlerData) => void;
    outputWorkerMetadata: boolean;
  };

  type BreeOptions = Partial<Omit<BreeConfigs, 'jobs'>> & {
    jobs?: Array<string | (() => void) | JobOptions>;
  };

  type PluginFunc<T = unknown> = (options: T, c: typeof Bree) => void;

  function extend<T = unknown>(plugin: PluginFunc<T>, options?: T): Bree;

  type BreeLogger = {
    info: (...args: any[]) => any;
    warn: (...args: any[]) => any;
    error: (...args: any[]) => any;
  };
}
