import { useSyncExternalStore } from 'react';
import { AppState, type NativeEventSubscription } from 'react-native';
import { calendarDate } from '../domain/models';
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
let lifecycle: NativeEventSubscription | undefined;
let current = calendarDate();
function update() {
  const next = calendarDate();
  if (current !== next) {
    current = next;
    for (const listener of listeners) {
      listener();
    }
  }
}
function schedule() {
  if (timer) {
    clearTimeout(timer);
  }
  const next = new Date();
  next.setHours(24, 0, 0, 30);
  timer = setTimeout(() => {
    update();
    schedule();
  }, Math.max(1000, next.getTime() - Date.now()));
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  update();
  if (listeners.size === 1) {
    schedule();
    lifecycle = AppState.addEventListener('change', state => {
      if (state === 'active') {
        update();
        schedule();
      }
    });
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      if (timer) {
        clearTimeout(timer);
      }
      timer = undefined;
      lifecycle?.remove();
      lifecycle = undefined;
    }
  };
}
export function useCalendarDay() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current,
  );
}
