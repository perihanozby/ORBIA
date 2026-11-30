import React from 'react';
import Renderer, { act } from 'react-test-renderer';
import { useApp } from '../src/app/store';
import { translate, type Language } from '../src/app/strings';
import { calendarDate } from '../src/domain/models';
import { Editor } from '../src/features/editor/Editor';
import { Onboarding } from '../src/features/onboarding/Onboarding';
import {
  TodayScreen,
  TasksScreen,
  GoalsScreen,
  HabitsScreen,
  MoreScreen,
} from '../src/features/workspace/Screens';
import { Button, UiContext } from '../src/ui/kit';
import { testDatabase } from '../test-utils/database';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: jest.fn(),
}));
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: 320, height: 640, scale: 1, fontScale: 2 }),
}));

test.each<[Language, boolean]>([
  ['en', false],
  ['tr', false],
  ['en', true],
  ['tr', true],
])(
  'all workspace pages render in %s / dark=%s with 320dp width and 2x text',
  async (language, isDark) => {
    const db = testDatabase();
    let tree: Renderer.ReactTestRenderer | undefined;
    const open = jest.fn();
    const mount = async (content: React.ReactNode) => {
      if (tree) {
        await act(async () => {
          tree!.unmount();
        });
      }
      await act(async () => {
        tree = Renderer.create(
          <UiContext.Provider value={{ language, isDark }}>
            {content}
          </UiContext.Provider>,
        );
      });
      expect(tree!.toJSON()).not.toBeNull();
    };
    try {
      await useApp.getState().initialize(db.repository);
      await mount(<Onboarding />);
      for (const Screen of [
        TodayScreen,
        TasksScreen,
        GoalsScreen,
        HabitsScreen,
      ]) {
        await mount(<Screen open={open} />); // Empty states.
      }
      await act(async () => {
        await useApp.getState().run(async repo => {
          await repo.saveGoal('qa-goal', 'Learning', '', ['Read a book']);
          await repo.saveTask({
            id: 'qa-task',
            title: 'Read a chapter',
            description: 'Small daily progress',
            dueDate: calendarDate(),
            goalId: 'qa-goal',
            priority: 1,
          });
          await repo.saveHabit(
            'qa-habit',
            'Morning stretch',
            '',
            [0, 1, 2, 3, 4, 5, 6],
          );
        });
      });
      for (const Screen of [
        TodayScreen,
        TasksScreen,
        GoalsScreen,
        HabitsScreen,
      ]) {
        await mount(<Screen open={open} />); // Persisted populated states.
      }
      await mount(<MoreScreen open={open} />);
      for (const page of [
        'calendar',
        'notes',
        'insights',
        'search',
        'settings',
        'focus',
        'backup',
        'about',
      ] as const) {
        await act(async () => {
          tree!.root
            .findAllByType(Button)
            .find(b => b.props.label === translate(language, page))!
            .props.onPress();
        });
        expect(tree!.toJSON()).not.toBeNull();
        await act(async () => {
          tree!.root
            .findAllByType(Button)
            .find(b => b.props.label === translate(language, 'more'))!
            .props.onPress();
        });
      }
      for (const kind of ['task', 'goal', 'habit', 'note'] as const) {
        await mount(<Editor request={{ kind }} close={jest.fn()} />);
      }
    } finally {
      if (tree) {
        await act(async () => {
          tree!.unmount();
        });
      }
      db.close();
    }
  },
);
