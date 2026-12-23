import { describe, expect, it, vi } from 'vitest';
import { createPlayback, requestPainting } from '../src/ui/lightMap/controls';

// A cancelled callback can already be in the task queue. Run it deliberately.
function queue() {
  const tasks: { seconds: number; run: () => void; cancel: () => void }[] = [];
  const after = (seconds: number, run: () => void) => {
    const cancel = vi.fn();
    tasks.push({ seconds, run, cancel });
    return cancel;
  };
  return { tasks, after };
}

describe('light map controls', () => {
  it('stops on disconnect, lets the visitor scrub offline and never resumes on reconnect', () => {
    const { after, tasks } = queue();
    const go = vi.fn();
    const changed = vi.fn();
    const clock = createPlayback(after, changed);
    const view = { step: 2, max: 24, bare: false, offline: false, loading: false, go };
    clock.update(view);
    clock.toggle();
    expect(changed).toHaveBeenLastCalledWith(true);
    expect(tasks[0]!.seconds).toBe(1.2);
    clock.update({ ...view, offline: true });
    expect(changed).toHaveBeenLastCalledWith(false);
    expect(tasks[0]!.cancel).toHaveBeenCalledOnce();
    clock.toggle();
    tasks[0]!.run();
    expect(go).not.toHaveBeenCalled();
    clock.scrub(7);
    expect(go.mock.calls).toEqual([[7]]);
    clock.update({ ...view, step: 7 });
    tasks[0]!.run();
    expect(tasks).toHaveLength(1);
    expect(go.mock.calls).toEqual([[7]]);
    clock.toggle();
    tasks[1]!.run();
    expect(go.mock.calls).toEqual([[7], [8]]);
  });

  it('invalidates old steps on pause, loading, manual seek, Now and unmount', () => {
    const { after, tasks } = queue();
    const go = vi.fn();
    const clock = createPlayback(after, vi.fn());
    const view = { step: 24, max: 24, bare: false, offline: false, loading: false, go };
    clock.update(view);
    clock.toggle();
    clock.toggle();
    tasks[0]!.run();
    clock.toggle();
    clock.update({ ...view, loading: true });
    tasks[1]!.run();
    expect(tasks).toHaveLength(2);
    expect(go).not.toHaveBeenCalled();
    clock.update(view);
    tasks[2]!.run();
    tasks[2]!.run();
    expect(go.mock.calls).toEqual([[0]]);
    clock.update({ ...view, step: 0 });
    clock.scrub(12);
    tasks[3]!.run();
    clock.update({ ...view, step: 12 });
    clock.toggle();
    clock.now();
    tasks[4]!.run();
    expect(go.mock.calls).toEqual([[0], [12], [0]]);
    clock.update({ ...view, step: 0 });
    clock.toggle();
    clock.dispose();
    tasks[5]!.run();
    expect(go).toHaveBeenCalledTimes(3);
  });

  it('does not play or scrub a bare map, but can always reset it to Now', () => {
    const { after, tasks } = queue();
    const go = vi.fn();
    const clock = createPlayback(after, vi.fn());
    clock.update({ step: 4, max: 24, bare: true, offline: false, loading: false, go });
    clock.toggle();
    clock.scrub(5);
    clock.now();
    expect(tasks).toHaveLength(0);
    expect(go.mock.calls).toEqual([[0]]);
  });
});

describe('LightMap painting', () => {
  const selection = 'rain:4:west';

  function canvas(current: string | null = null) {
    const painted = { current };
    const clear = vi.fn();
    const load = vi.fn(async () => 'pixels');
    const draw = vi.fn((_value: string) => true);
    const report = vi.fn();
    return { selection, painted, clear, load, draw, report, bare: false, offline: false };
  }

  function pending() {
    let resolve!: (value: string) => void;
    let reject!: (reason: Error) => void;
    const promise = new Promise<string>((ok, fail) => { resolve = ok; reject = fail; });
    return { promise, resolve, reject };
  }

  it('retires the debounce once, even when a cancelled callback is delivered', async () => {
    const { tasks, after } = queue();
    const job = canvas();
    const dispose = requestPainting(after, job);
    expect(tasks).toHaveLength(1);
    expect(tasks[0]!.seconds).toBe(0.08);
    expect(job.load).not.toHaveBeenCalled();
    dispose();
    dispose();
    expect(tasks[0]!.cancel).toHaveBeenCalledTimes(1);
    await tasks[0]!.run();
    expect(job.load).not.toHaveBeenCalled();
    expect(job.draw).not.toHaveBeenCalled();
    expect(job.report.mock.calls).toEqual([['loading']]);
    expect(job.painted.current).toBeNull();
  });

  it('loads and paints once even if the same timer fires twice before the response', async () => {
    const { tasks, after } = queue();
    const job = canvas('wind:4:west');
    const data = pending();
    job.load.mockReturnValue(data.promise);
    const dispose = requestPainting(after, job);
    expect(job.clear).toHaveBeenCalledOnce();
    expect(job.painted.current).toBeNull();
    tasks[0]!.run();
    tasks[0]!.run();
    expect(job.load).toHaveBeenCalledOnce();
    expect(job.draw).not.toHaveBeenCalled();
    data.resolve('rain at four');
    await data.promise;
    await tasks[0]!.run();
    expect(job.load).toHaveBeenCalledOnce();
    expect(job.draw.mock.calls).toEqual([['rain at four']]);
    expect(job.report.mock.calls).toEqual([['loading'], ['forecast']]);
    expect(job.painted.current).toBe(selection);
    dispose();
    dispose();
    expect(job.painted.current).toBe(selection);
  });

  it.each(['resolve', 'reject'])('ignores a late %s after a different hour has painted', async outcome => {
    const { tasks, after } = queue();
    const job = canvas();
    const stale = pending();
    job.load.mockReturnValueOnce(stale.promise).mockResolvedValueOnce('hour five');
    const retire = requestPainting(after, job);
    tasks[0]!.run();
    expect(job.load).toHaveBeenCalledOnce();
    retire();
    const next = 'rain:5:west';
    const dispose = requestPainting(after, { ...job, selection: next });
    await tasks[1]!.run();
    expect(job.painted.current).toBe(next);
    const clears = job.clear.mock.calls.length;
    if (outcome === 'resolve') stale.resolve('hour four');
    else stale.reject(new Error('late outage'));
    await stale.promise.catch(() => {});
    expect(job.draw.mock.calls).toEqual([['hour five']]);
    expect(job.report.mock.calls).toEqual([['loading'], ['loading'], ['forecast']]);
    expect(job.painted.current).toBe(next);
    expect(job.clear).toHaveBeenCalledTimes(clears);
    dispose();
  });

  it('keeps the exact painted selection offline and retires a refresh on disconnect', async () => {
    const { tasks, after } = queue();
    const job = canvas();
    const dispose = requestPainting(after, job);
    await tasks[0]!.run();
    dispose();
    expect(job.painted.current).toBe(selection);
    job.clear.mockClear();
    const offline = requestPainting(after, { ...job, offline: true });
    expect(job.clear).not.toHaveBeenCalled();
    expect(job.painted.current).toBe(selection);
    expect(job.report).toHaveBeenLastCalledWith('offline');
    offline();
    const stale = pending();
    job.load.mockReturnValueOnce(stale.promise);
    const retire = requestPainting(after, job);
    tasks[1]!.run();
    retire();
    const disconnected = requestPainting(after, { ...job, offline: true });
    const before = job.painted.current;
    stale.resolve('retired refresh');
    await stale.promise;
    expect(job.painted.current).toBe(before);
    expect(job.draw.mock.calls).toEqual([['pixels']]);
    expect(job.report).toHaveBeenLastCalledWith('offline');
    expect(tasks).toHaveLength(2);
    disconnected();
  });

  it.each(['rain:5:west', 'wind:4:west', 'rain:4:east'])(
    'clears the wrong offline image for %s and fetches that selection only on reconnect',
    async next => {
      const { tasks, after } = queue();
      const job = canvas(selection);
      const offline = requestPainting(after, { ...job, selection: next, offline: true });
      expect(job.clear).toHaveBeenCalledOnce();
      expect(job.painted.current).toBeNull();
      expect(job.report.mock.calls).toEqual([['offline']]);
      expect(job.load).not.toHaveBeenCalled();
      expect(tasks).toHaveLength(0);
      offline();
      const dispose = requestPainting(after, { ...job, selection: next });
      await tasks[0]!.run();
      expect(job.load).toHaveBeenCalledOnce();
      expect(job.draw.mock.calls).toEqual([['pixels']]);
      expect(job.report.mock.calls).toEqual([['offline'], ['loading'], ['forecast']]);
      expect(job.painted.current).toBe(next);
      dispose();
    },
  );

  it('clears a bare map without scheduling a forecast, even with matching pixels', () => {
    const { tasks, after } = queue();
    const job = canvas(selection);
    const dispose = requestPainting(after, { ...job, bare: true });
    expect(tasks).toHaveLength(0);
    expect(job.load).not.toHaveBeenCalled();
    expect(job.clear).toHaveBeenCalledOnce();
    expect(job.painted.current).toBeNull();
    expect(job.report.mock.calls).toEqual([['bare']]);
    dispose();
    dispose();
  });

  it.each(['rejected load', 'thrown load', 'empty draw', 'thrown draw'])(
    'does not advertise a forecast after a %s', async failure => {
      const { tasks, after } = queue();
      const job = canvas('wind:4:west');
      const error = new Error('unavailable');
      if (failure === 'rejected load') job.load.mockRejectedValueOnce(error);
      if (failure === 'thrown load') job.load.mockImplementationOnce(() => { throw error; });
      if (failure === 'empty draw') job.draw.mockReturnValueOnce(false);
      if (failure === 'thrown draw') job.draw.mockImplementationOnce(() => { throw error; });
      const dispose = requestPainting(after, job);
      await tasks[0]!.run();
      expect(job.report.mock.calls).toEqual([['loading'], ['missing']]);
      expect(job.painted.current).toBeNull();
      expect(job.draw).toHaveBeenCalledTimes(failure.endsWith('load') ? 0 : 1);
      dispose();
    },
  );
});
