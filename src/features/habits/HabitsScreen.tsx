import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { OpenEditor } from '../../app/navigationTypes';
import { useApp } from '../../app/store';
import { isHabitDue } from '../../domain/models';
import { Button, Empty, Label, styles, useUi } from '../../ui/kit';
import { useCalendarDay } from '../../ui/useCalendarDay';
import { HabitCard } from '../habits/HabitCard';
export function HabitsScreen({ open }: { open: OpenEditor }) {
  const { data } = useApp();
  const { t } = useUi();
  const today = useCalendarDay();
  const [archived, setArchived] = useState(false);
  const habits = data.habits
    .filter(h => !!h.archived === archived)
    .sort(
      (a, b) => Number(isHabitDue(b, today)) - Number(isHabitDue(a, today)),
    );
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Label size={30} bold>
        {t('habits')}
      </Label>
      <Label muted>{t('emptyHabitsBody')}</Label>
      <View style={styles.row}>
        <Button
          secondary
          selected={!archived}
          label={t('habits')}
          onPress={() => setArchived(false)}
        />
        <Button
          secondary
          selected={archived}
          label={t('archived')}
          onPress={() => setArchived(true)}
        />
      </View>
      <Button label={t('addHabit')} onPress={() => open({ kind: 'habit' })} />
      {habits.map(habit => (
        <HabitCard key={habit.id} habit={habit} open={open} />
      ))}
      {!habits.length && (
        <Empty title={t('emptyHabits')} body={t('emptyHabitsBody')} />
      )}
    </ScrollView>
  );
}
