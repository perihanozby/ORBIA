import { ScrollView, StyleSheet, View } from 'react-native';
import type { OpenEditor } from '../../app/navigationTypes';
import { useApp } from '../../app/store';
import { isHabitDue, type TaskItem } from '../../domain/models';
import {
  Button,
  Card,
  Empty,
  Label,
  Section,
  styles,
  useUi,
} from '../../ui/kit';
import { useCalendarDay } from '../../ui/useCalendarDay';
import { GoalCard } from '../goals/GoalCard';
import { HabitCard } from '../habits/HabitCard';
import { TaskCard } from '../tasks/TaskCard';
export function TodayScreen({ open }: { open: OpenEditor }) {
  const { data } = useApp();
  const { t, c, language } = useUi();
  const today = useCalendarDay();
  const tasks = data.tasks.filter(task => task.dueDate === today);
  const completed = tasks.filter(task => task.completedAt).length;
  const selected = data.selections
    .filter(s => s.date === today)
    .map(s => data.tasks.find(task => task.id === s.taskId))
    .filter((task): task is TaskItem => !!task);
  const habits = data.habits.filter(h => isHabitDue(h, today));
  const overdue = data.tasks.filter(
    task => !task.completedAt && task.dueDate && task.dueDate < today,
  );
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.row}>
        <View style={layoutStyles.viewFlex}>
          <Label bold size={20}>
            ORBIA
          </Label>
          <Label muted size={12}>
            {t('tagline')}
          </Label>
        </View>
        <Label muted size={12}>
          {new Intl.DateTimeFormat(language, {
            month: 'short',
            day: 'numeric',
          }).format(new Date())}
        </Label>
      </View>
      <View style={layoutStyles.viewGap}>
        <Label muted size={11} bold>
          {t('compass')}
        </Label>
        <Label size={34} bold>
          {t('greeting')}
        </Label>
      </View>
      <Card tint={c.secondarySurface}>
        <Label bold size={18}>
          {t('progress')}
        </Label>
        <Label size={38} bold>
          {completed} / {tasks.length}
        </Label>
        <Label muted>{t('completed')}</Label>
        <View style={[layoutStyles.viewHeight, { backgroundColor: c.surface }]}>
          <View
            style={[
              layoutStyles.viewHeight2,
              {
                width: `${
                  tasks.length ? (completed / tasks.length) * 100 : 0
                }%`,
                backgroundColor: c.primary,
              },
            ]}
          />
        </View>
      </Card>
      <Section title={t('focusThree')}>
        <Label muted>{t('focusHint')}</Label>
        {selected.length ? (
          selected.map(task => (
            <TaskCard key={task.id} task={task} open={open} />
          ))
        ) : (
          <Button
            secondary
            label={t('addTask')}
            onPress={() => open({ kind: 'task', date: today })}
          />
        )}
      </Section>
      <Section title={t('todayTasks')}>
        {tasks.length ? (
          tasks.map(task => <TaskCard key={task.id} task={task} open={open} />)
        ) : (
          <Empty
            title={t('emptyTasks')}
            body={t('emptyTasksBody')}
            action={
              <Button
                label={t('addTask')}
                onPress={() => open({ kind: 'task', date: today })}
              />
            }
          />
        )}
      </Section>
      {overdue.length > 0 && (
        <Section title={t('gentleReset')}>
          <Label muted>{t('resetBody')}</Label>
          {overdue.map(task => (
            <TaskCard key={task.id} task={task} open={open} />
          ))}
        </Section>
      )}
      <Section title={t('todayHabits')}>
        {habits.length ? (
          habits.map(habit => (
            <HabitCard key={habit.id} habit={habit} open={open} />
          ))
        ) : (
          <Button
            secondary
            label={t('addHabit')}
            onPress={() => open({ kind: 'habit' })}
          />
        )}
      </Section>
      {data.goals.some(g => !g.archived && !g.completedAt) && (
        <Section title={t('goalPath')}>
          {data.goals
            .filter(g => !g.archived && !g.completedAt)
            .slice(0, 2)
            .map(goal => (
              <GoalCard key={goal.id} goal={goal} open={open} />
            ))}
        </Section>
      )}
      <Button
        label={t('addTask')}
        onPress={() => open({ kind: 'task', date: today })}
      />
    </ScrollView>
  );
}

const layoutStyles = StyleSheet.create({
  viewFlex: { flex: 1 },
  viewGap: { gap: 12 },
  viewHeight: { height: 5, borderRadius: 5 },
  viewHeight2: { height: 5, borderRadius: 5 },
});
