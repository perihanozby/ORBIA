import { FlatList, Modal, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../app/store';
import type { Goal } from '../../domain/models';
import { Button, Card, Label, styles, useUi } from '../../ui/kit';
import { useReducedMotion } from '../../ui/useReducedMotion';
export function GoalHistory({
  goal,
  close,
}: {
  goal: Goal;
  close: () => void;
}) {
  const { data } = useApp();
  const { t, c, language } = useUi();
  const reduced = useReducedMotion();
  const events = data.goalActivities
    .filter(event => event.goalId === goal.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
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
        <FlatList
          data={events}
          keyExtractor={event => event.id}
          contentContainerStyle={styles.page}
          ListHeaderComponent={
            <View style={styles.section}>
              <Label size={26} bold>
                {goal.title}
              </Label>
              <Label muted>{t('activityHistory')}</Label>
              <Button secondary label={t('close')} onPress={close} />
            </View>
          }
          renderItem={({ item }) => (
            <Card>
              <Label bold>{t(item.kind)}</Label>
              <Label>{item.subject}</Label>
              <Label muted size={12}>
                {new Intl.DateTimeFormat(language, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(new Date(item.createdAt))}
              </Label>
            </Card>
          )}
          ListEmptyComponent={<Label muted>{t('noResults')}</Label>}
        />
      </SafeAreaView>
    </Modal>
  );
}

const layoutStyles = StyleSheet.create({
  safeAreaViewFlex: { flex: 1 },
});
