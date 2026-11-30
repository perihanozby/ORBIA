import { Alert } from 'react-native';
import { useUi } from './kit';
export function useDelete() {
  const { t } = useUi();
  return (action: () => void) =>
    Alert.alert(t('deleteTitle'), t('deleteBody'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('delete'), style: 'destructive', onPress: action },
    ]);
}
