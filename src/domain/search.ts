import type { Snapshot } from './models';
import type { Language } from '../app/strings';
export function searchable(value: string, language: Language) {
  return value.normalize('NFKC').toLocaleLowerCase(language);
}
export function searchSnapshot(
  data: Snapshot,
  query: string,
  language: Language,
) {
  const needle = searchable(query.trim(), language);
  const matches = (value: string) =>
    !!needle && searchable(value, language).includes(needle);
  return {
    tasks: data.tasks.filter(task =>
      matches(`${task.title} ${task.description} ${task.tags || ''}`),
    ),
    goals: data.goals.filter(goal =>
      matches(`${goal.title} ${goal.description} ${goal.lifeArea || ''}`),
    ),
    habits: data.habits.filter(habit =>
      matches(`${habit.title} ${habit.description}`),
    ),
    notes: data.notes.filter(note => matches(`${note.title} ${note.body}`)),
  };
}
