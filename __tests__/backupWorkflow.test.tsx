import React from 'react';
import Renderer, { act } from 'react-test-renderer';
import { Alert } from 'react-native';
import { BackupPanel } from '../src/features/backup/BackupPanel';
import { Button } from '../src/ui/kit';
import { testDatabase } from '../test-utils/database';
import { useApp } from '../src/app/store';
import { makeBackup } from '../src/data/backup';
import { emptySnapshot } from '../src/domain/models';
import { openBackupFile } from '../src/services/documents';
jest.mock('../src/services/documents', () => ({
  openBackupFile: jest.fn(),
  saveBackupFile: jest.fn(),
}));
test('file import validates and previews before explicit destructive confirmation', async () => {
  const db = testDatabase();
  let tree: Renderer.ReactTestRenderer | undefined;
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  try {
    await useApp.getState().initialize(db.repository);
    await db.repository.saveNote('existing', 'Keep', 'Until confirmed');
    const incoming = emptySnapshot();
    incoming.notes.push({
      id: 'restored',
      title: 'Restored',
      body: 'From backup',
      updatedAt: new Date().toISOString(),
    });
    jest.mocked(openBackupFile).mockResolvedValue(makeBackup(incoming));
    await act(async () => {
      tree = Renderer.create(<BackupPanel />);
    });
    await act(async () => {
      await tree!.root
        .findAllByType(Button)
        .find(b => b.props.label === 'Choose a backup file')!
        .props.onPress();
    });
    expect((await db.repository.snapshot()).notes[0].id).toBe('existing');
    await act(async () => {
      tree!.root
        .findAllByType(Button)
        .find(b => b.props.label === 'Restore')!
        .props.onPress();
    });
    expect((await db.repository.snapshot()).notes[0].id).toBe('existing');
    const buttons = alert.mock.calls[alert.mock.calls.length - 1]?.[2];
    await act(async () => {
      await buttons?.find(button => button.text === 'Restore')?.onPress?.();
    });
    expect((await db.repository.snapshot()).notes[0].id).toBe('restored');
  } finally {
    if (tree) {
      await act(async () => tree!.unmount());
    }
    alert.mockRestore();
    db.close();
  }
});
