import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useApp } from '../../app/store';
import { BrandMark, Icon } from '../../ui/Icon';
import { Button, Card, Label, styles, useUi } from '../../ui/kit';
const pages = [
  { title: 'welcome', body: 'welcomeBody', icon: 'today' },
  { title: 'onboardTasks', body: 'onboardTasksBody', icon: 'tasks' },
  { title: 'onboardHabits', body: 'onboardHabitsBody', icon: 'habits' },
  { title: 'onboardGoals', body: 'onboardGoalsBody', icon: 'goals' },
] as const;
export function Onboarding() {
  const { t, c } = useUi();
  const { run, busy } = useApp();
  const [page, setPage] = useState(0);
  const finish = () => {
    run(repo => repo.preference('onboarded', 'yes'));
  };
  return (
    <ScrollView contentContainerStyle={layoutStyles.scrollViewFlexGrow}>
      <View style={layoutStyles.viewMaxWidth}>
        <View style={styles.row}>
          <BrandMark color={c.primary} />
          <View style={layoutStyles.viewFlex}>
            <Label size={24} bold>
              ORBIA
            </Label>
            <Label muted>{t('tagline')}</Label>
          </View>
        </View>
        <Card tint={c.secondarySurface}>
          <Icon name={pages[page].icon} color={c.primary} size={48} />
          <Label size={30} bold>
            {t(pages[page].title)}
          </Label>
          <Label size={17} muted>
            {t(pages[page].body)}
          </Label>
        </Card>
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 1, max: pages.length, now: page + 1 }}
          style={styles.row}
        >
          {pages.map((_, index) => (
            <View
              key={index}
              style={[
                layoutStyles.viewHeight,
                { backgroundColor: index === page ? c.primary : c.border },
              ]}
            />
          ))}
          <Label muted size={12}>
            {page + 1} / {pages.length}
          </Label>
        </View>
        <View style={styles.row}>
          <Button
            secondary
            label={t('back')}
            disabled={page === 0 || busy}
            onPress={() => setPage(value => value - 1)}
          />
          <Button
            label={t(page === pages.length - 1 ? 'start' : 'nextStep')}
            disabled={busy}
            onPress={
              page === pages.length - 1
                ? finish
                : () => setPage(value => value + 1)
            }
          />
          <Button
            secondary
            label={t('skipOnboarding')}
            disabled={busy}
            onPress={finish}
          />
        </View>
        <View style={styles.row}>
          <Button
            secondary
            label={t('englishName')}
            onPress={() => {
              run(repo => repo.preference('language', 'en'));
            }}
          />
          <Button
            secondary
            label={t('turkishName')}
            onPress={() => {
              run(repo => repo.preference('language', 'tr'));
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const layoutStyles = StyleSheet.create({
  scrollViewFlexGrow: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 24,
  },
  viewMaxWidth: { maxWidth: 600, width: '100%', alignSelf: 'center', gap: 24 },
  viewFlex: { flex: 1 },
  viewHeight: { height: 4, width: 32, borderRadius: 3 },
});
