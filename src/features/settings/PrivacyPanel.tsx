import React, { useState } from 'react';
import { Alert, Linking, View } from 'react-native';
import { useApp } from '../../app/store';
import { APP_VERSION, SUPPORT_EMAIL } from '../../app/config';
import { Button, Card, Field, Label, styles, useUi } from '../../ui/kit';
export function PrivacyPanel() {
  const { t } = useUi();
  const { run, busy } = useApp();
  const [showDelete, setShowDelete] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const clear = () =>
    Alert.alert(t('clearData'), t('clearDataWarning'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: () => {
          run(repo => repo.clearAll());
        },
      },
    ]);
  return (
    <>
      <Card>
        <Label size={20} bold>
          {t('privacy')}
        </Label>
        <Label muted>{t('privacyBody')}</Label>
        <Label muted>{t('backupInfo')}</Label>
      </Card>
      <Card>
        <Label bold>{t('support')}</Label>
        <Label>ORBIA {APP_VERSION}</Label>
        <Button
          secondary
          label={SUPPORT_EMAIL}
          onPress={() => {
            Linking.openURL(`mailto:${SUPPORT_EMAIL}`).catch(() =>
              Alert.alert(t('error'), t('emailUnavailable')),
            );
          }}
        />
      </Card>
      <Card>
        <Label bold>{t('yourData')}</Label>
        <Label muted>{t('clearDataWarning')}</Label>
        <Button
          secondary
          label={t('clearData')}
          disabled={busy}
          onPress={() => setShowDelete(value => !value)}
        />
        {showDelete && (
          <View style={styles.section}>
            <Label>
              {t('typeDelete')} {t('deleteWord')}
            </Label>
            <Field
              label={t('confirmation')}
              value={confirmation}
              onChangeText={setConfirmation}
              autoCapitalize="characters"
              autoCorrect={false}
            />
            <Button
              label={t('clearData')}
              disabled={busy || confirmation !== t('deleteWord')}
              onPress={clear}
            />
          </View>
        )}
      </Card>
    </>
  );
}
