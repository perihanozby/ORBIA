import { NativeModules } from 'react-native';
interface Documents {
  createBackup(content: string): Promise<boolean>;
  openBackup(): Promise<string | null>;
}
function module(): Documents {
  const documents = NativeModules.OrbiaDocuments as Documents | undefined;
  if (!documents) {
    throw new Error('documentError');
  }
  return documents;
}
export const saveBackupFile = (content: string) =>
  module().createBackup(content);
export const openBackupFile = () => module().openBackup();
