import { Modal, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Habit } from '../../domain/models';
import { Button, Label, styles, useUi } from '../../ui/kit';
import { useReducedMotion } from '../../ui/useReducedMotion';
import { CalendarPanel } from '../calendar/CalendarPanel';
export function HabitHistory({
  habit,
  close,
}: {
  habit: Habit;
  close: () => void;
}) {
  const { t, c } = useUi();
  const reduced = useReducedMotion();
  return (
    <Modal
      visible
      animationType={reduced ? 'none' : 'slide'}
      onRequestClose={close}
    >
      <SafeAreaView
        style={[
          layoutStyles.safeAreaViewFlex,
          { backgroundColor: c.background },
        ]}
      >
        <ScrollView contentContainerStyle={styles.page}>
          <Label size={26} bold>
            {habit.title}
          </Label>
          <Button secondary label={t('close')} onPress={close} />
          <CalendarPanel habitId={habit.id} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const layoutStyles = StyleSheet.create({
  safeAreaViewFlex: { flex: 1 },
});
