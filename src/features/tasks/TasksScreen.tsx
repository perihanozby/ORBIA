import { useDeferredValue, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import type { OpenEditor } from '../../app/navigationTypes';
import { useApp } from '../../app/store';
import type { StringKey } from '../../app/strings';
import { searchable } from '../../domain/search';
import { Button, Empty, Field, Label, styles, useUi } from '../../ui/kit';
import { useCalendarDay } from '../../ui/useCalendarDay';
import { TaskCard } from '../tasks/TaskCard';
export function TasksScreen({ open }: { open: OpenEditor }) {
  const { data } = useApp();
  const { t, language } = useUi();
  const today = useCalendarDay();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StringKey>('all');
  const [priorityFilter, setPriorityFilter] = useState<number | null>(null);
  const [sort, setSort] = useState<'priority' | 'date' | 'title'>('priority');
  const deferredQuery = useDeferredValue(query);
  const tasks = data.tasks
    .filter(task =>
      searchable(
        `${task.title} ${task.description} ${task.tags || ''}`,
        language,
      ).includes(searchable(deferredQuery, language)),
    )
    .filter(task => priorityFilter === null || task.priority === priorityFilter)
    .filter(
      task =>
        filter === 'all' ||
        (filter === 'completed' && !!task.completedAt) ||
        (filter === 'today' && task.dueDate === today) ||
        (filter === 'upcoming' &&
          !task.completedAt &&
          !!task.dueDate &&
          task.dueDate > today) ||
        (filter === 'overdue' &&
          !task.completedAt &&
          !!task.dueDate &&
          task.dueDate < today),
    )
    .sort(
      (a, b) =>
        Number(!!a.completedAt) - Number(!!b.completedAt) ||
        (sort === 'priority'
          ? b.priority - a.priority
          : sort === 'title'
          ? a.title.localeCompare(b.title, language)
          : (a.dueDate || '9999').localeCompare(b.dueDate || '9999')) ||
        a.createdAt.localeCompare(b.createdAt),
    );
  return (
    <FlatList
      data={tasks}
      keyExtractor={task => task.id}
      renderItem={({ item }) => <TaskCard task={item} open={open} />}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.page}
      ListHeaderComponent={
        <View style={layoutStyles.viewGap}>
          <Label size={30} bold>
            {t('tasks')}
          </Label>
          <Field label={t('search')} value={query} onChangeText={setQuery} />
          <View style={styles.row}>
            {(
              ['all', 'today', 'upcoming', 'completed', 'overdue'] as const
            ).map(key => (
              <Button
                key={key}
                secondary
                selected={filter === key}
                label={t(key)}
                onPress={() => setFilter(key)}
              />
            ))}
          </View>
          <Label muted>{t('priority')}</Label>
          <View style={styles.row}>
            <Button
              secondary
              selected={priorityFilter === null}
              label={t('all')}
              onPress={() => setPriorityFilter(null)}
            />
            {(['normal', 'important', 'high'] as const).map((key, index) => (
              <Button
                key={key}
                secondary
                selected={priorityFilter === index}
                label={t(key)}
                onPress={() => setPriorityFilter(index)}
              />
            ))}
          </View>
          <Label muted>{t('sortBy')}</Label>
          <View style={styles.row}>
            {(['priority', 'date', 'title'] as const).map(value => (
              <Button
                key={value}
                secondary
                selected={sort === value}
                label={t(
                  value === 'priority'
                    ? 'priority'
                    : value === 'date'
                    ? 'sortDate'
                    : 'title',
                )}
                onPress={() => setSort(value)}
              />
            ))}
          </View>
          <Button label={t('addTask')} onPress={() => open({ kind: 'task' })} />
        </View>
      }
      ListEmptyComponent={
        <Empty title={t('emptyTasks')} body={t('emptyTasksBody')} />
      }
    />
  );
}

const layoutStyles = StyleSheet.create({
  viewGap: { gap: 24, marginBottom: 24 },
});
