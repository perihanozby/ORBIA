import { StyleSheet, View } from 'react-native';
import type { OpenEditor } from '../../app/navigationTypes';
import { useApp } from '../../app/store';
import { type TaskItem } from '../../domain/models';
import { Button, Card, Check, Label, styles, useUi } from '../../ui/kit';
import { useCalendarDay } from '../../ui/useCalendarDay';
import { useDelete } from '../../ui/useDelete';

export function TaskCard({ task, open }: { task: TaskItem; open: OpenEditor }) {
  const { t, language } = useUi();
  const { data, run, busy } = useApp();
  const today = useCalendarDay();
  const confirm = useDelete();
  const selected = data.selections.some(
    s => s.date === today && s.taskId === task.id,
  );
  return (
    <Card>
      <View style={layoutStyles.viewFlexDirection}>
        <Check
          checked={!!task.completedAt}
          disabled={busy}
          label={`${t(task.completedAt ? 'undo' : 'done')}: ${task.title}`}
          onPress={() => {
            if (!busy) {
              run(r => r.completeTask(task.id, !task.completedAt));
            }
          }}
        />
        <View style={layoutStyles.viewFlex}>
          <Label
            bold
            muted={!!task.completedAt}
            style={
              task.completedAt
                ? layoutStyles.labelTextDecorationLine
                : undefined
            }
          >
            {task.title}
          </Label>
          {task.description ? (
            <Label muted>
              {task.description.slice(0, 180)}
              {task.description.length > 180 ? '…' : ''}
            </Label>
          ) : null}
          <Label muted size={12}>
            {task.dueDate
              ? new Intl.DateTimeFormat(language, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }).format(new Date(`${task.dueDate}T12:00:00`))
              : t('backlog')}
            {task.priority > 0
              ? ` · ${t(task.priority === 2 ? 'high' : 'important')}`
              : ''}
          </Label>
        </View>
      </View>
      {data.subtasks
        .filter(item => item.taskId === task.id)
        .sort((a, b) => a.position - b.position)
        .map(item => (
          <View key={item.id} style={layoutStyles.viewFlexDirection2}>
            <Check
              checked={!!item.completed}
              label={item.title}
              onPress={() => {
                run(repo => repo.subtask(item.id, !item.completed));
              }}
            />
            <View style={layoutStyles.viewFlex2}>
              <Label muted>{item.title}</Label>
            </View>
          </View>
        ))}
      <View style={styles.row}>
        <Button
          secondary
          selected={selected}
          label={`${selected ? '✓ ' : ''}${t('focusThree')}`}
          accessibilityLabel={t(selected ? 'removeFocus' : 'selectFocus')}
          disabled={busy}
          onPress={() => {
            run(r => r.selectFocus(task.id, today));
          }}
        />
        <Button
          secondary
          label={t('edit')}
          onPress={() => open({ kind: 'task', item: task })}
        />
        <Button
          secondary
          label={t('delete')}
          onPress={() =>
            confirm(() => {
              run(r => r.deleteTask(task.id));
            })
          }
        />
      </View>
      {!task.completedAt && task.dueDate && task.dueDate < today && (
        <View style={styles.row}>
          <Button
            secondary
            label={t('moveToday')}
            onPress={() => {
              run(r => r.moveTask(task.id, today));
            }}
          />
          <Button
            secondary
            label={t('backlog')}
            onPress={() => {
              run(r => r.moveTask(task.id, null));
            }}
          />
        </View>
      )}
    </Card>
  );
}

const layoutStyles = StyleSheet.create({
  viewFlexDirection: { flexDirection: 'row', alignItems: 'flex-start' },
  viewFlex: { flex: 1, gap: 4, paddingTop: 10 },
  labelTextDecorationLine: { textDecorationLine: 'line-through' },
  viewFlexDirection2: { flexDirection: 'row', alignItems: 'center' },
  viewFlex2: { flex: 1 },
});
