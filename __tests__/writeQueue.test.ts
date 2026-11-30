import { useApp } from '../src/app/store';
import { testDatabase } from '../test-utils/database';
test('concurrent user saves and timer checkpoints are queued, never dropped while busy', async () => {
  const db = testDatabase();
  try {
    await useApp.getState().initialize(db.repository);
    const run = useApp.getState().run;
    const results = await Promise.all([
      run(repo => repo.saveNote('first', 'First', 'Autosave')),
      run(repo => repo.saveNote('second', 'Second', 'Another action')),
      run(repo => repo.preference('language', 'tr')),
    ]);
    expect(results).toEqual([true, true, true]);
    const data = await db.repository.snapshot();
    expect(data.notes).toHaveLength(2);
    expect(data.preferences.language).toBe('tr');
    expect(useApp.getState().busy).toBe(false);
    const failed = run(async () => {
      throw new Error('writeFailed');
    });
    const successful = run(repo =>
      repo.saveNote('third', 'Third', 'After failure'),
    );
    expect(await failed).toBe(false);
    expect(await successful).toBe(true);
    expect((await db.repository.snapshot()).notes).toHaveLength(3);
  } finally {
    db.close();
  }
});
