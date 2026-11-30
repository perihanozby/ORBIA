import { testDatabase } from '../test-utils/database';
import { localDate } from '../src/domain/productivity';
import { makeBackup } from '../src/data/backup';
test('installed version-three data migrates to version four without losing tasks, completions or notes', async () => {
  const db = testDatabase();
  try {
    await db.repository.initialize();
    await db.repository.saveTask(
      {
        id: 'old',
        title: 'Existing task',
        description: 'Keep',
        dueDate: localDate('2026-11-30'),
        goalId: null,
        priority: 2,
      },
      ['Existing subtask'],
    );
    await db.repository.completeTask('old', true);
    await db.repository.saveNote('note', 'Existing note', 'Keep this too');
    const before = await db.repository.snapshot();
    for (const column of ['dueTime', 'tags', 'reminderTime']) {
      db.raw.exec(`ALTER TABLE tasks DROP COLUMN ${column}`);
    }
    for (const column of ['targetDate', 'completedAt', 'lifeArea']) {
      db.raw.exec(`ALTER TABLE goals DROP COLUMN ${column}`);
    }
    db.raw.exec(
      'ALTER TABLE habits DROP COLUMN reminderTime; DROP TABLE goalActivities; PRAGMA user_version=3',
    );
    await db.repository.initialize();
    const after = await db.repository.snapshot();
    expect(after.tasks[0].title).toBe(before.tasks[0].title);
    expect(after.tasks[0].completedAt).toBe(before.tasks[0].completedAt);
    expect(after.subtasks).toEqual(before.subtasks);
    expect(after.notes).toEqual(before.notes);
    expect(after.tasks[0]).toMatchObject({
      dueTime: null,
      reminderTime: null,
      tags: '',
    });
    expect(db.raw.prepare('PRAGMA user_version').get()?.user_version).toBe(4);
  } finally {
    db.close();
  }
});
test('goal activity history is real, idempotent and preserved in backups', async () => {
  const db = testDatabase();
  try {
    await db.repository.initialize();
    await db.repository.saveGoal('g', 'A real goal', '', ['First step']);
    const milestone = (await db.repository.snapshot()).milestones[0];
    await db.repository.milestone(milestone.id, true);
    await db.repository.milestone(milestone.id, true);
    await db.repository.completeGoal('g', true);
    await db.repository.completeGoal('g', false);
    const data = await db.repository.snapshot();
    expect(data.goalActivities.map(event => event.kind).sort()).toEqual(
      [
        'goalCreated',
        'milestoneCompleted',
        'goalCompleted',
        'goalReopened',
      ].sort(),
    );
    await db.repository.restoreBackup(makeBackup(data));
    expect((await db.repository.snapshot()).goalActivities).toHaveLength(4);
    await db.repository.deleteGoal('g');
    expect((await db.repository.snapshot()).goalActivities).toHaveLength(0);
  } finally {
    db.close();
  }
});
