import { emptySnapshot } from '../src/domain/models';
import { searchSnapshot } from '../src/domain/search';
test('global search respects Turkish casing and searches tags/descriptions without returning all rows for blank input', () => {
  const data = emptySnapshot();
  data.tasks.push({
    id: 't',
    title: 'Işık',
    description: 'Okuma',
    tags: 'sağlık',
    dueDate: null,
    priority: 0,
    goalId: null,
    completedAt: null,
    createdAt: '2026-11-30T00:00:00Z',
  });
  expect(searchSnapshot(data, 'ışık', 'tr').tasks).toHaveLength(1);
  expect(searchSnapshot(data, 'SAĞLIK', 'tr').tasks).toHaveLength(1);
  expect(searchSnapshot(data, ' ', 'tr').tasks).toHaveLength(0);
});
