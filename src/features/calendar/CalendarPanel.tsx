import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useApp } from '../../app/store';
import { dateAtNoon, monthGrid } from '../../domain/calendar';
import { calendarDate, isHabitDue, type TaskItem } from '../../domain/models';
import type { LocalDate } from '../../domain/productivity';
import { Icon } from '../../ui/Icon';
import { Button, Card, Label, Section, useUi } from '../../ui/kit';
import type { OpenEditor } from '../workspace/Screens';
export function CalendarPanel({
  open,
  renderTask = () => null,
  habitId,
}: {
  open?: OpenEditor;
  renderTask?: (task: TaskItem) => React.ReactNode;
  habitId?: string;
}) {
  const { data, run, busy } = useApp();
  const { t, c, language } = useUi();
  const [selected, setSelected] = useState(calendarDate());
  const [month, setMonth] = useState(() => {
    const date = new Date();
    date.setDate(1);
    return calendarDate(date);
  });
  const { width, fontScale } = useWindowDimensions();
  const weekStart = data.preferences.weekStart === '0' ? 0 : 1;
  const grid = monthGrid(month, weekStart);
  const cell = Math.max(
    48,
    Math.floor((width - 24) / 7),
    Math.ceil(fontScale * 24 + 16),
  );
  const selectedTasks = habitId
    ? []
    : data.tasks.filter(task => task.dueDate === selected);
  const formatter = new Intl.DateTimeFormat(language, { dateStyle: 'full' });
  const dayLabel = (date: LocalDate) => {
    const occurrence = habitId
      ? data.occurrences.find(
          row => row.habitId === habitId && row.date === date,
        )
      : undefined;
    return `${formatter.format(dateAtNoon(date))}, ${
      habitId
        ? t(
            occurrence?.state === 'complete'
              ? 'completed'
              : occurrence?.state === 'skipped'
              ? 'skipped'
              : 'notRecorded',
          )
        : `${data.tasks.filter(task => task.dueDate === date).length} ${t(
            'tasks',
          )}`
    }`;
  };
  const move = (delta: number) => {
    const date = dateAtNoon(month);
    date.setMonth(date.getMonth() + delta);
    setMonth(calendarDate(date));
  };
  return (
    <>
      <Label muted>{t('calendarHint')}</Label>
      <View style={layoutStyles.viewFlexDirection}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('previous')}
          onPress={() => move(-1)}
          style={layoutStyles.pressableMinWidth}
        >
          <Icon name="previous" color={c.primary} />
        </Pressable>
        <Label bold size={18} style={layoutStyles.labelFlex}>
          {new Intl.DateTimeFormat(language, {
            month: 'long',
            year: 'numeric',
          }).format(dateAtNoon(month))}
        </Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('next')}
          onPress={() => move(1)}
          style={layoutStyles.pressableMinWidth2}
        >
          <Icon name="next" color={c.primary} />
        </Pressable>
      </View>
      <ScrollView
        horizontal
        style={layoutStyles.scrollViewMarginHorizontal}
        contentContainerStyle={{ minWidth: cell * 7 }}
      >
        <View style={[layoutStyles.viewGap, { width: cell * 7 }]}>
          <View style={layoutStyles.viewFlexDirection2}>
            {Array.from({ length: 7 }, (_, index) => {
              const day = (index + weekStart) % 7;
              const date = new Date(2026, 10, 1 + day, 12);
              return (
                <View
                  key={day}
                  style={[layoutStyles.viewAlignItems, { width: cell }]}
                >
                  <Label size={12} bold muted>
                    {new Intl.DateTimeFormat(language, {
                      weekday: 'short',
                    }).format(date)}
                  </Label>
                </View>
              );
            })}
          </View>
          {Array.from({ length: grid.length / 7 }, (_, row) => (
            <View key={row} style={layoutStyles.viewFlexDirection3}>
              {grid.slice(row * 7, row * 7 + 7).map((date, index) =>
                date ? (
                  <Pressable
                    key={date}
                    accessibilityRole="button"
                    accessibilityLabel={dayLabel(date)}
                    accessibilityState={{ selected: date === selected }}
                    onPress={() => setSelected(date)}
                    style={({ pressed }) => [
                      layoutStyles.pressableAlignItems,
                      {
                        width: cell,
                        minHeight: cell,
                        opacity: pressed ? 0.65 : 1,
                      },
                    ]}
                  >
                    <View
                      style={[
                        layoutStyles.viewBorderRadius,
                        date === calendarDate()
                          ? layoutStyles.todayBorder
                          : layoutStyles.dayBorder,
                        {
                          width: cell - 8,
                          minHeight: cell - 8,
                          backgroundColor:
                            date === selected ? c.primary : c.surface,
                          borderColor:
                            date === calendarDate() ? c.primary : c.border,
                        },
                      ]}
                    >
                      <Label
                        bold={date === selected}
                        style={{
                          color: date === selected ? c.background : c.text,
                        }}
                      >
                        {new Intl.NumberFormat(language).format(
                          Number(date.slice(-2)),
                        )}
                      </Label>
                      {(habitId
                        ? data.occurrences.some(
                            occurrence =>
                              occurrence.habitId === habitId &&
                              occurrence.date === date &&
                              occurrence.state === 'complete',
                          )
                        : data.tasks.some(task => task.dueDate === date)) && (
                        <View
                          style={[
                            layoutStyles.viewWidth,
                            {
                              backgroundColor:
                                date === selected ? c.background : c.primary,
                            },
                          ]}
                        />
                      )}
                    </View>
                  </Pressable>
                ) : (
                  <View
                    key={`blank-${index}`}
                    style={{ width: cell, minHeight: cell }}
                  />
                ),
              )}
            </View>
          ))}
        </View>
      </ScrollView>
      <Section title={formatter.format(dateAtNoon(selected))}>
        {!habitId && open && (
          <Button
            label={t('addTask')}
            onPress={() => open({ kind: 'task', date: selected })}
          />
        )}
        {selectedTasks.map(renderTask)}
        {!habitId && !selectedTasks.length && (
          <Label muted>{t('calendarEmpty')}</Label>
        )}
        {data.habits
          .filter(
            habit =>
              (!habitId || habit.id === habitId) &&
              isHabitDue(habitId ? { ...habit, archived: 0 } : habit, selected),
          )
          .map(habit => {
            const occurrence = data.occurrences.find(
              row => row.habitId === habit.id && row.date === selected,
            );
            return (
              <Card key={habit.id}>
                <Label bold>{habit.title}</Label>
                <Label muted>
                  {t(
                    occurrence?.state === 'complete'
                      ? 'completed'
                      : occurrence?.state === 'skipped'
                      ? 'skipped'
                      : selected > calendarDate()
                      ? 'upcoming'
                      : 'notRecorded',
                  )}
                </Label>
                {selected <= calendarDate() && (
                  <View style={layoutStyles.viewFlexDirection4}>
                    <Button
                      secondary
                      label={t(
                        occurrence?.state === 'complete' ? 'undo' : 'done',
                      )}
                      disabled={busy}
                      onPress={() => {
                        run(repo =>
                          repo.trackHabit(
                            habit.id,
                            selected,
                            occurrence?.state === 'complete'
                              ? null
                              : 'complete',
                          ),
                        );
                      }}
                    />
                    <Button
                      secondary
                      label={t(
                        occurrence?.state === 'skipped' ? 'undo' : 'skipDate',
                      )}
                      disabled={busy}
                      onPress={() => {
                        run(repo =>
                          repo.trackHabit(
                            habit.id,
                            selected,
                            occurrence?.state === 'skipped' ? null : 'skipped',
                          ),
                        );
                      }}
                    />
                  </View>
                )}
              </Card>
            );
          })}
      </Section>
    </>
  );
}

const layoutStyles = StyleSheet.create({
  todayBorder: { borderWidth: 2 },
  dayBorder: { borderWidth: 1 },
  viewFlexDirection: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pressableMinWidth: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelFlex: { flex: 1, textAlign: 'center' },
  pressableMinWidth2: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollViewMarginHorizontal: { marginHorizontal: -12 },
  viewGap: { gap: 4 },
  viewFlexDirection2: { flexDirection: 'row' },
  viewAlignItems: { alignItems: 'center', paddingVertical: 8 },
  viewFlexDirection3: { flexDirection: 'row' },
  pressableAlignItems: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  viewBorderRadius: {
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewWidth: { width: 4, height: 4, borderRadius: 2 },
  viewFlexDirection4: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
