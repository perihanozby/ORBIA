import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { OpenEditor } from '../../app/navigationTypes';
import { useApp } from '../../app/store';
import { Button, Empty, Label, styles, useUi } from '../../ui/kit';
import { GoalCard } from '../goals/GoalCard';
export function GoalsScreen({ open }: { open: OpenEditor }) {
  const { data } = useApp();
  const { t } = useUi();
  const [status, setStatus] = useState<'active' | 'completed' | 'archived'>(
    'active',
  );
  const goals = data.goals.filter(goal =>
    status === 'archived'
      ? !!goal.archived
      : !goal.archived &&
        (status === 'completed' ? !!goal.completedAt : !goal.completedAt),
  );
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Label size={30} bold>
        {t('goals')}
      </Label>
      <Label muted>{t('emptyGoalsBody')}</Label>
      <View style={styles.row}>
        <Button
          secondary
          selected={status === 'active'}
          label={t('activeGoals')}
          onPress={() => setStatus('active')}
        />
        <Button
          secondary
          selected={status === 'archived'}
          label={t('archived')}
          onPress={() => setStatus('archived')}
        />
        <Button
          secondary
          selected={status === 'completed'}
          label={t('completed')}
          onPress={() => setStatus('completed')}
        />
      </View>
      <Button label={t('addGoal')} onPress={() => open({ kind: 'goal' })} />
      {goals.map(goal => (
        <GoalCard key={goal.id} goal={goal} open={open} />
      ))}
      {!goals.length && (
        <Empty title={t('emptyGoals')} body={t('emptyGoalsBody')} />
      )}
    </ScrollView>
  );
}
