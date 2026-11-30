import React from 'react';
import Renderer, { act } from 'react-test-renderer';
import { useApp } from '../src/app/store';
import { en } from '../src/app/strings';
import { FocusPanel } from '../src/features/focus/FocusPanel';
import { Button } from '../src/ui/kit';
import { testDatabase } from '../test-utils/database';

test('focus pause, remount and resume retain only verified elapsed time', async () => {
  jest.useFakeTimers();
  const db = testDatabase();
  let tree: Renderer.ReactTestRenderer | undefined;
  const press = async (label: string) => {
    await act(async () => {
      const button = tree!.root
        .findAllByType(Button)
        .find(node => node.props.label === label);
      expect(button).toBeDefined();
      await button!.props.onPress();
    });
  };
  try {
    await useApp.getState().initialize(db.repository);
    await act(async () => {
      tree = Renderer.create(<FocusPanel />);
    });
    await press(en.startFocus);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(12000);
    });
    await press(en.pause);
    expect(
      (await db.repository.snapshot()).focusSessions[0].verifiedSeconds,
    ).toBe(12);
    await act(async () => {
      tree!.unmount();
    });
    await act(async () => {
      await jest.advanceTimersByTimeAsync(30000);
    });
    await act(async () => {
      tree = Renderer.create(<FocusPanel />);
    });
    await press(en.resume);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(5000);
    });
    await press(en.finish);
    const sessions = (await db.repository.snapshot()).focusSessions;
    expect(sessions).toHaveLength(1);
    expect(sessions[0]).toMatchObject({
      state: 'finished',
      verifiedSeconds: 17,
    });
  } finally {
    if (tree) {
      await act(async () => {
        tree!.unmount();
      });
    }
    db.close();
    jest.useRealTimers();
  }
});
