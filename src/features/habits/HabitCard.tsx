import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { OpenEditor } from '../../app/navigationTypes';
import { useApp } from '../../app/store';
import { habitStats } from '../../domain/habitStats';
import { calendarDate, type Habit } from '../../domain/models';
import { Button, Card, Check, Label, styles, useUi } from '../../ui/kit';
import { useCalendarDay } from '../../ui/useCalendarDay';
import { useDelete } from '../../ui/useDelete';
import { HabitHistory } from '../habits/HabitHistory';

export function HabitCard({ habit, open }: { habit: Habit; open: OpenEditor }) {
  const [history, setHistory] = useState(false);
  const { t, c, isDark, language } = useUi();
  const { data, run, busy } = useApp();
  const today = useCalendarDay();
  const confirm = useDelete();
  const occurrence = data.occurrences.find(
    o => o.habitId === habit.id && o.date === today,
  );
  const statistics = habitStats(habit, data.occurrences, today);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(`${today}T12:00:00`);
    date.setDate(date.getDate() - 6 + i);
    return calendarDate(date);
  });
  return (
    <Card tint={isDark ? c.surface : c.peach}>
      <View style={layoutStyles.viewFlexDirection}>
        <View style={layoutStyles.viewFlex}>
          <Label size={18} bold>
            {habit.title}
          </Label>
          {habit.description ? <Label muted>{habit.description}</Label> : null}
        </View>
        <Check
          checked={occurrence?.state === 'complete'}
          disabled={busy}
          label={`${t(occurrence?.state === 'complete' ? 'undo' : 'done')}: ${
            habit.title
          }`}
          onPress={() => {
            if (!busy) {
              run(r =>
                r.trackHabit(
                  habit.id,
                  today,
                  occurrence?.state === 'complete' ? null : 'complete',
                ),
              );
            }
          }}
        />
      </View>
      <View style={styles.row}>
        <Label muted>
          {t('currentStreak')}: {statistics.current} {t('days')}
        </Label>
        <Label muted>
          {t('bestStreak')}: {statistics.best} {t('days')}
        </Label>
        <Label muted>
          {t('completionRate')}:{' '}
          {new Intl.NumberFormat(language, {
            style: 'percent',
            maximumFractionDigits: 0,
          }).format(statistics.rate)}
        </Label>
      </View>
      <View style={styles.row}>
        {week.map(date => {
          const complete = data.occurrences.some(
            o =>
              o.habitId === habit.id &&
              o.date === date &&
              o.state === 'complete',
          );
          return (
            <View key={date} style={layoutStyles.viewAlignItems}>
              <Label size={11} muted>
                {new Intl.DateTimeFormat(language, {
                  weekday: 'narrow',
                }).format(new Date(`${date}T12:00:00`))}
              </Label>
              <View
                accessibilityLabel={`${date}: ${
                  complete ? t('completed') : t('none')
                }`}
                style={[
                  layoutStyles.viewWidth,
                  {
                    backgroundColor: complete ? c.primary : c.surface,
                    borderColor: c.border,
                  },
                ]}
              >
                {complete ? (
                  <Label
                    size={12}
                    style={[
                      layoutStyles.labelTextAlign,
                      { color: c.background },
                    ]}
                  >
                    ✓
                  </Label>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
      <View style={styles.row}>
        <Button
          secondary
          label={t(occurrence?.state === 'skipped' ? 'undo' : 'skip')}
          disabled={busy}
          onPress={() => {
            run(r =>
              r.trackHabit(
                habit.id,
                today,
                occurrence?.state === 'skipped' ? null : 'skipped',
              ),
            );
          }}
        />
        <Button
          secondary
          label={t('edit')}
          onPress={() => open({ kind: 'habit', item: habit })}
        />
        <Button
          secondary
          label={t('activityHistory')}
          onPress={() => setHistory(true)}
        />
        <Button
          secondary
          label={t(habit.archived ? 'restore' : 'archive')}
          onPress={() => {
            run(repo => repo.archiveHabit(habit.id, !habit.archived));
          }}
        />
        <Button
          secondary
          label={t('delete')}
          onPress={() =>
            confirm(() => {
              run(r => r.deleteHabit(habit.id));
            })
          }
        />
      </View>
      {occurrence?.state === 'skipped' && <Label muted>{t('skipped')}</Label>}
      {history && (
        <HabitHistory habit={habit} close={() => setHistory(false)} />
      )}
    </Card>
  );
}

const layoutStyles = StyleSheet.create({
  viewFlexDirection: { flexDirection: 'row', alignItems: 'center' },
  viewFlex: { flex: 1 },
  viewAlignItems: { alignItems: 'center', gap: 5, minWidth: 28 },
  viewWidth: { width: 23, height: 23, borderRadius: 12, borderWidth: 1 },
  labelTextAlign: { textAlign: 'center' },
});
