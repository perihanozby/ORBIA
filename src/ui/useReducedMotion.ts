import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useApp } from '../app/store';
export function useReducedMotion() {
  const preference = useApp(
    state => state.data.preferences.reducedMotion === 'yes',
  );
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(value => {
        if (active) {
          setReduced(value);
        }
      })
      .catch(() => {
        if (active) {
          setReduced(true);
        }
      });
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduced,
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return reduced || preference;
}
