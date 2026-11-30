import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { OpenEditor } from '../../app/navigationTypes';
import { useApp } from '../../app/store';
import { type Goal } from '../../domain/models';
import { Button, Card, Check, Label, styles, useUi } from '../../ui/kit';
import { useDelete } from '../../ui/useDelete';
import { GoalHistory } from '../goals/GoalHistory';

export function GoalCard({ goal, open }: { goal: Goal; open: OpenEditor }) {
  const [history, setHistory] = useState(false);
  const { t, c, isDark, language } = useUi();
  const { data, run } = useApp();
  const confirm = useDelete();
  const milestones = data.milestones.filter(m => m.goalId === goal.id);
  const done = milestones.filter(m => m.completed).length;
  const progress = milestones.length ? done / milestones.length : 0;
  return (
    <Card tint={isDark ? c.surface : c.lavender}>
      <Label size={20} bold>
        {goal.title}
      </Label>
      {goal.description ? <Label muted>{goal.description}</Label> : null}
      {goal.lifeArea && <Label muted>{goal.lifeArea}</Label>}
      {goal.targetDate && (
        <Label muted>
          {t('targetDateLabel')}:{' '}
          {new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(
            new Date(`${goal.targetDate}T12:00:00`),
          )}
        </Label>
      )}
      {goal.completedAt && <Label bold>{t('completed')}</Label>}
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: 0,
          max: Math.max(1, milestones.length),
          now: done,
        }}
        style={[layoutStyles.viewHeight, { backgroundColor: c.surface }]}
      >
        <View
          style={[
            layoutStyles.viewHeight2,
            { width: `${progress * 100}%`, backgroundColor: c.primary },
          ]}
        />
      </View>
      <Label muted>
        {new Intl.NumberFormat(language, {
          style: 'percent',
          maximumFractionDigits: 0,
        }).format(progress)}
      </Label>
      {milestones.map(m => (
        <View key={m.id} style={layoutStyles.viewFlexDirection}>
          <Check
            checked={!!m.completed}
            label={m.title}
            onPress={() => {
              run(r => r.milestone(m.id, !m.completed));
            }}
          />
          <View style={layoutStyles.viewFlex}>
            <Label>{m.title}</Label>
          </View>
        </View>
      ))}
      {data.tasks
        .filter(task => task.goalId === goal.id)
        .map(task => (
          <Button
            key={task.id}
            secondary
            label={task.title}
            onPress={() => open({ kind: 'task', item: task })}
          />
        ))}
      <View style={styles.row}>
        <Button
          secondary
          label={t('edit')}
          onPress={() => open({ kind: 'goal', item: goal })}
        />
        <Button
          secondary
          label={t('activityHistory')}
          onPress={() => setHistory(true)}
        />
        <Button
          secondary
          label={t(goal.completedAt ? 'reopenGoal' : 'completeGoal')}
          onPress={() => {
            run(repo => repo.completeGoal(goal.id, !goal.completedAt));
          }}
        />
        <Button
          secondary
          label={t(goal.archived ? 'restore' : 'archive')}
          onPress={() => {
            run(r => r.archiveGoal(goal.id, !goal.archived));
          }}
        />
        <Button
          secondary
          label={t('delete')}
          onPress={() =>
            confirm(() => {
              run(r => r.deleteGoal(goal.id));
            })
          }
        />
      </View>
      {history && <GoalHistory goal={goal} close={() => setHistory(false)} />}
    </Card>
  );
}

const layoutStyles = StyleSheet.create({
  viewHeight: { height: 6, borderRadius: 4, overflow: 'hidden' },
  viewHeight2: { height: 6 },
  viewFlexDirection: { flexDirection: 'row', alignItems: 'center' },
  viewFlex: { flex: 1 },
});
