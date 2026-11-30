import { testDatabase } from '../test-utils/database';
import { localDate } from '../src/domain/productivity';
import { makeBackup } from '../src/data/backup';
test('version-four metadata, reminders and goal edits survive transactional backup restore', async () => {
  const db = testDatabase();
  try {
    await db.repository.initialize();
    await db.repository.saveGoal('g', 'Healthy rhythm', '', ['First step'], {
      targetDate: localDate('2026-12-31'),
      lifeArea: 'Health',
    });
    const first = await db.repository.snapshot();
    await db.repository.saveGoal('g', 'Healthy rhythm', '', [], {
      targetDate: localDate('2026-12-31'),
      lifeArea: 'Health',
      editedMilestones: [{ id: first.milestones[0].id, title: 'Walk outside' }],
    });
    await db.repository.completeGoal('g', true);
    await db.repository.saveTask({
      id: 't',
      title: 'Walk',
      description: '',
      dueDate: localDate('2026-12-01'),
      dueTime: '18:00',
      reminderTime: '17:45',
      tags: ' health , outside ',
      goalId: 'g',
      priority: 1,
    });
    await db.repository.saveHabit('h', 'Water', '', [1, 3, 5], '09:30');
    const backup = makeBackup(await db.repository.snapshot());
    await db.repository.restoreBackup(backup);
    const restored = await db.repository.snapshot();
    expect(restored.tasks[0]).toMatchObject({
      dueTime: '18:00',
      reminderTime: '17:45',
      tags: 'health, outside',
    });
    expect(restored.goals[0]).toMatchObject({
      targetDate: '2026-12-31',
      lifeArea: 'Health',
    });
    expect(restored.goals[0].completedAt).toBeTruthy();
    expect(restored.milestones[0].title).toBe('Walk outside');
    expect(restored.habits[0].reminderTime).toBe('09:30');
    await expect(
      db.repository.saveTask({
        id: 'bad',
        title: 'Invalid time',
        description: '',
        dueDate: null,
        goalId: null,
        priority: 0,
        dueTime: '25:70',
      }),
    ).rejects.toThrow('invalidTime');
  } finally {
    db.close();
  }
});
