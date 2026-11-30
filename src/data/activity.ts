import type { SqlExecutor } from './repository';
import type { GoalActivity } from '../domain/models';
export async function recordGoalActivity(
  tx: SqlExecutor,
  goalId: string,
  kind: GoalActivity['kind'],
  subject: string,
) {
  await tx.execute(
    'INSERT INTO goalActivities(id,goalId,kind,subject,createdAt) VALUES(lower(hex(randomblob(16))),?,?,?,?)',
    [goalId, kind, subject, new Date().toISOString()],
  );
}
