import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useDeferredValue, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, View } from 'react-native';
import { APP_VERSION } from '../../app/config';
import type { OpenEditor } from '../../app/navigationTypes';
import { useApp } from '../../app/store';
import { searchable, searchSnapshot } from '../../domain/search';
import {
  Button,
  Card,
  Field,
  Label,
  Section,
  styles,
  useUi,
} from '../../ui/kit';
import { useDelete } from '../../ui/useDelete';
import { BackupPanel } from '../backup/BackupPanel';
import { CalendarPanel } from '../calendar/CalendarPanel';
import { FocusPanel } from '../focus/FocusPanel';
import { InsightsPanel } from '../insights/InsightsPanel';
import { PrivacyPanel } from '../settings/PrivacyPanel';
import { ReminderSettings } from '../settings/ReminderSettings';
import { TaskCard } from '../tasks/TaskCard';
export function MoreScreen({ open }: { open: OpenEditor }) {
  const { data, run } = useApp();
  const { t, c, language } = useUi();
  const confirm = useDelete();
  const [page, setPage] = useState<
    | 'menu'
    | 'notes'
    | 'calendar'
    | 'insights'
    | 'search'
    | 'settings'
    | 'about'
    | 'backup'
    | 'focus'
  >('menu');
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          if (page !== 'menu') {
            setPage('menu');
            return true;
          }
          return false;
        },
      );
      return () => subscription.remove();
    }, [page]),
  );
  const [query, setQuery] = useState('');
  const lower = searchable(useDeferredValue(query), language);
  const matches = (value: string) =>
    searchable(value, language).includes(lower);
  const results = searchSnapshot(data, lower, language);
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.page}
    >
      <Label size={30} bold>
        {t(page === 'menu' ? 'more' : page)}
      </Label>
      {page !== 'menu' && (
        <Button secondary label={t('more')} onPress={() => setPage('menu')} />
      )}
      {page === 'menu' && (
        <>
          <Label muted>{t('tagline')}</Label>
          {(
            [
              'calendar',
              'notes',
              'insights',
              'search',
              'settings',
              'focus',
              'backup',
              'about',
            ] as const
          ).map(key => (
            <Button
              key={key}
              secondary
              label={t(key)}
              onPress={() => setPage(key)}
            />
          ))}
        </>
      )}
      {page === 'notes' && (
        <>
          <Label muted>{t('notesHint')}</Label>
          <Field label={t('search')} value={query} onChangeText={setQuery} />
          <Button label={t('addNote')} onPress={() => open({ kind: 'note' })} />
          {data.notes
            .filter(n => matches(n.title + ' ' + n.body))
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
            .map(note => (
              <Card key={note.id}>
                <Label bold size={18}>
                  {note.title || t('notes')}
                </Label>
                <Label muted>
                  {note.body.slice(0, 240)}
                  {note.body.length > 240 ? '…' : ''}
                </Label>
                <View style={styles.row}>
                  <Button
                    secondary
                    label={t('edit')}
                    onPress={() => open({ kind: 'note', item: note })}
                  />
                  <Button
                    secondary
                    label={t('delete')}
                    onPress={() =>
                      confirm(() => {
                        run(r => r.deleteNote(note.id));
                      })
                    }
                  />
                </View>
              </Card>
            ))}
        </>
      )}
      {page === 'calendar' && (
        <CalendarPanel
          open={open}
          renderTask={task => (
            <TaskCard key={task.id} task={task} open={open} />
          )}
        />
      )}
      {page === 'insights' && <InsightsPanel open={open} />}
      {page === 'search' && (
        <>
          <Field
            label={t('searchHint')}
            value={query}
            onChangeText={setQuery}
          />
          {query.trim() &&
            Object.values(results).every(items => !items.length) && (
              <Label muted>{t('noResults')}</Label>
            )}
          {query.trim() && (
            <>
              <Section title={t('tasks')}>
                {results.tasks.map(task => (
                  <TaskCard key={task.id} task={task} open={open} />
                ))}
              </Section>
              <Section title={t('goals')}>
                {results.goals.map(g => (
                  <Button
                    key={g.id}
                    secondary
                    label={g.title}
                    onPress={() => open({ kind: 'goal', item: g })}
                  />
                ))}
              </Section>
              <Section title={t('habits')}>
                {results.habits.map(h => (
                  <Button
                    key={h.id}
                    secondary
                    label={h.title}
                    onPress={() => open({ kind: 'habit', item: h })}
                  />
                ))}
              </Section>
              <Section title={t('notes')}>
                {results.notes.map(n => (
                  <Button
                    key={n.id}
                    secondary
                    label={n.title || t('notes')}
                    onPress={() => open({ kind: 'note', item: n })}
                  />
                ))}
              </Section>
            </>
          )}
        </>
      )}
      {page === 'settings' && (
        <>
          <Section title={t('language')}>
            <View style={styles.row}>
              <Button
                secondary
                selected={language === 'en'}
                label={t('englishName')}
                onPress={() => {
                  run(r => r.preference('language', 'en'));
                }}
              />
              <Button
                secondary
                selected={language === 'tr'}
                label={t('turkishName')}
                onPress={() => {
                  run(r => r.preference('language', 'tr'));
                }}
              />
            </View>
          </Section>
          <ReminderSettings />
          <Section title={t('itemReminders')}>
            <View style={styles.row}>
              {(['yes', 'no'] as const).map(value => (
                <Button
                  key={value}
                  secondary
                  selected={(data.preferences.itemReminders || 'yes') === value}
                  label={t(value === 'yes' ? 'enabled' : 'disabled')}
                  onPress={() => {
                    run(repo => repo.preference('itemReminders', value));
                  }}
                />
              ))}
            </View>
          </Section>
          <Section title={t('weekStart')}>
            <View style={styles.row}>
              {(['1', '0'] as const).map(value => (
                <Button
                  key={value}
                  secondary
                  selected={(data.preferences.weekStart || '1') === value}
                  label={t(value === '1' ? 'monday' : 'sunday')}
                  onPress={() => {
                    run(repo => repo.preference('weekStart', value));
                  }}
                />
              ))}
            </View>
          </Section>
          <Section title={t('reducedMotion')}>
            <View style={styles.row}>
              {(['yes', 'no'] as const).map(value => (
                <Button
                  key={value}
                  secondary
                  selected={(data.preferences.reducedMotion || 'no') === value}
                  label={t(value === 'yes' ? 'enabled' : 'disabled')}
                  onPress={() => {
                    run(repo => repo.preference('reducedMotion', value));
                  }}
                />
              ))}
            </View>
          </Section>
          <Section title={t('appearance')}>
            <View style={styles.row}>
              {(['system', 'light', 'dark'] as const).map(value => (
                <Button
                  key={value}
                  secondary
                  selected={(data.preferences.appearance || 'system') === value}
                  label={t(value)}
                  onPress={() => {
                    run(r => r.preference('appearance', value));
                  }}
                />
              ))}
            </View>
          </Section>
          <PrivacyPanel />
        </>
      )}
      {page === 'focus' && <FocusPanel />}
      {page === 'backup' && <BackupPanel />}
      {page === 'about' && (
        <Card>
          <View
            style={[
              styles.orbit,
              [layoutStyles.viewMargin, { borderColor: c.primary }],
            ]}
          />
          <Label size={28} bold>
            ORBIA
          </Label>
          <Label muted>{t('aboutBody')}</Label>
          <Label muted>{APP_VERSION}</Label>
        </Card>
      )}
    </ScrollView>
  );
}

const layoutStyles = StyleSheet.create({
  viewMargin: { margin: 12 },
});
