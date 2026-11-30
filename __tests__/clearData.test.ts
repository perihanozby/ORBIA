import { testDatabase } from '../test-utils/database';
test('explicit user data deletion is transactional and leaves schema usable', async () => {
  const db = testDatabase();
  try {
    await db.repository.initialize();
    await db.repository.saveNote('n', 'Private', 'Note');
    await db.repository.preference('onboarded', 'yes');
    await db.repository.saveGoal('g', 'Goal', '', ['Milestone']);
    await db.repository.clearAll();
    const data = await db.repository.snapshot();
    expect(data.notes).toHaveLength(0);
    expect(data.goals).toHaveLength(0);
    expect(data.preferences).toEqual({});
    await db.repository.initialize();
    await db.repository.saveNote('new', 'New', 'After deletion');
    expect((await db.repository.snapshot()).notes).toHaveLength(1);
  } finally {
    db.close();
  }
});
