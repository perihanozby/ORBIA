import { create } from 'zustand';
import type { Repository } from '../data/repository';
import { emptySnapshot, type Snapshot } from '../domain/models';
interface AppState {
  data: Snapshot;
  ready: boolean;
  busy: boolean;
  error: string | null;
  repository: Repository | null;
  initialize: (repository: Repository) => Promise<void>;
  run: (
    operation: (repository: Repository) => Promise<unknown>,
  ) => Promise<boolean>;
}
// Serialize every write, including lifecycle checkpoints and autosaves. A busy
// indicator must never silently discard a user action.
let writeTail: Promise<unknown> = Promise.resolve();
let pendingWrites = 0;
export const useApp = create<AppState>((set, get) => ({
  data: emptySnapshot(),
  ready: false,
  busy: false,
  error: null,
  repository: null,
  async initialize(repository) {
    set({ error: null, busy: true, ready: false });
    try {
      await repository.initialize();
      set({ repository, data: await repository.snapshot(), ready: true });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'storageError' });
    } finally {
      set({ busy: false });
    }
  },
  async run(operation) {
    const { repository } = get();
    if (!repository) {
      return false;
    }
    pendingWrites++;
    set({ busy: true });
    const job = writeTail.then(async () => {
      if (get().repository === repository) {
        set({ error: null });
      }
      try {
        await operation(repository);
        const data = await repository.snapshot();
        if (get().repository === repository) {
          set({ data });
        }
        return true;
      } catch (error) {
        if (get().repository === repository) {
          set({
            error: error instanceof Error ? error.message : 'storageError',
          });
        }
        return false;
      } finally {
        pendingWrites--;
        set({ busy: pendingWrites > 0 });
      }
    });
    writeTail = job;
    return job;
  },
}));
