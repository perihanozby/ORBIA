import React from 'react';
import { View } from 'react-native';
import { useApp } from '../../app/store';
import { calendarDate } from '../../domain/models';
import { dateAtNoon, shiftDate } from '../../domain/calendar';
import { Button, Card, Label, Section, useUi } from '../../ui/kit';
import type { OpenEditor } from '../workspace/Screens';
export function InsightsPanel({ open }: { open: OpenEditor }) {
  const { data } = useApp();
  const { t, c, language } = useUi();
  const today = calendarDate();
  const days = Array.from({ length: 7 }, (_, index) =>
    shiftDate(today, index - 6),
  );
  const activity = days.map(date => ({
    date,
    count: data.tasks.filter(
      task =>
        task.completedAt && calendarDate(new Date(task.completedAt)) === date,
    ).length,
  }));
  const max = Math.max(1, ...activity.map(day => day.count));
  const metrics = [
    {
      label: t('taskCount'),
      value: data.tasks.filter(task => task.completedAt).length,
    },
    {
      label: t('trackedHabits'),
      value: data.occurrences.filter(o => o.state === 'complete').length,
    },
    {
      label: t('focusMinutes'),
      value: Math.floor(
        data.focusSessions
          .filter(s => s.state === 'finished')
          .reduce((total, session) => total + session.verifiedSeconds, 0) / 60,
      ),
    },
  ];
  return (
    <>
      <Label muted>{t('insightsHint')}</Label>
      {metrics.map(metric => (
        <Card key={metric.label}>
          <Label size={34} bold>
            {new Intl.NumberFormat(language).format(metric.value)}
          </Label>
          <Label muted>{metric.label}</Label>
        </Card>
      ))}
      <Section title={t('weeklyActivity')}>
        <Card>
          <View
            style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}
          >
            {activity.map(day => (
              <View
                key={day.date}
                style={{ flex: 1, gap: 8, alignItems: 'center' }}
                accessibilityLabel={`${new Intl.DateTimeFormat(language, {
                  dateStyle: 'full',
                }).format(dateAtNoon(day.date))}: ${day.count} ${t(
                  'taskCount',
                )}`}
              >
                <Label size={12}>{day.count}</Label>
                <View
                  style={{
                    height: 80,
                    width: '100%',
                    justifyContent: 'flex-end',
                  }}
                >
                  <View
                    style={{
                      height: (day.count / max) * 80,
                      minHeight: 2,
                      backgroundColor: day.count ? c.primary : c.border,
                      borderRadius: 6,
                    }}
                  />
                </View>
                <Label muted size={11}>
                  {new Intl.DateTimeFormat(language, {
                    weekday: 'narrow',
                  }).format(dateAtNoon(day.date))}
                </Label>
              </View>
            ))}
          </View>
        </Card>
      </Section>
      <Section title={t('goalPath')}>
        {data.goals
          .filter(goal => !goal.archived)
          .map(goal => {
            const milestones = data.milestones.filter(
              m => m.goalId === goal.id,
            );
            const complete = milestones.filter(m => m.completed).length;
            return (
              <Card key={goal.id}>
                <Label bold>{goal.title}</Label>
                <Label muted>
                  {complete} / {milestones.length}
                </Label>
                <View
                  accessibilityRole="progressbar"
                  accessibilityValue={{
                    min: 0,
                    max: Math.max(1, milestones.length),
                    now: complete,
                  }}
                  style={{
                    height: 6,
                    backgroundColor: c.border,
                    borderRadius: 4,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      height: 6,
                      width: `${
                        milestones.length
                          ? (complete / milestones.length) * 100
                          : 0
                      }%`,
                      backgroundColor: c.primary,
                    }}
                  />
                </View>
                <Button
                  secondary
                  label={t('edit')}
                  onPress={() => open({ kind: 'goal', item: goal })}
                />
              </Card>
            );
          })}
        {!data.goals.length && <Label muted>{t('emptyGoalsBody')}</Label>}
      </Section>
    </>
  );
}
