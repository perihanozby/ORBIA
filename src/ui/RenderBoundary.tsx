import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { translate, type Language } from '../app/strings';
import { Button, Card, Label } from './kit';
export class RenderBoundary extends React.Component<
  { children: React.ReactNode; language: Language },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) {
      return this.props.children;
    }
    const t = (key: 'renderError' | 'renderErrorBody' | 'retry') =>
      translate(this.props.language, key);
    return (
      <ScrollView contentContainerStyle={layoutStyles.scrollViewFlexGrow}>
        <Card>
          <Label bold size={24}>
            {t('renderError')}
          </Label>
          <Label>{t('renderErrorBody')}</Label>
          <Button
            label={t('retry')}
            onPress={() => this.setState({ failed: false })}
          />
        </Card>
      </ScrollView>
    );
  }
}

const layoutStyles = StyleSheet.create({
  scrollViewFlexGrow: { flexGrow: 1, justifyContent: 'center', padding: 24 },
});
