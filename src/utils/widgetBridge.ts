/**
 * Widget Bridge — pushes a daily-quest snapshot from the WebView (localStorage)
 * to the native Android layer so the 4x2 home-screen widget can render it.
 *
 * The native side exposes `window.ShadowSystemBridge.pushWidgetData(json)` via
 * MainActivity's JavascriptInterface (only present inside the APK shell). In a
 * plain browser every call is a silent no-op, so this module is safe to import
 * unconditionally.
 */
import { HunterStorage } from '../services/hunterStorage';
import { getTodayWeekdayKey } from '../services/programGenerator';

interface WidgetState {
  title: string;
  minutes: number;
  xp: number;
  exercises: number;
  done: boolean;
  rest: boolean;
  rank: string;
  level: number;
}

function getBridge(): { pushWidgetData: (json: string) => void } | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as any).ShadowSystemBridge;
  if (bridge && typeof bridge.pushWidgetData === 'function') return bridge;
  return null;
}

export function isNativeApp(): boolean {
  return getBridge() !== null;
}

/** Build the widget payload from current on-device state and push it. */
export function syncWidget(): void {
  const bridge = getBridge();
  if (!bridge) return;
  try {
    const profile = HunterStorage.getProfile();
    const program = (HunterStorage as any).getTrainingProgram?.();
    const workouts: { date: string }[] = (HunterStorage as any).getWorkouts?.() || [];

    const todayKey = getTodayWeekdayKey();
    const day = program?.days?.find((d: any) => d.day === todayKey) || program?.days?.[0];
    const todayStr = new Date().toISOString().split('T')[0];
    const done = workouts.some((w) => w.date === todayStr);

    const state: WidgetState = {
      title: day?.title || 'Daily Quest',
      minutes: day?.estimatedMinutes || 30,
      xp: day?.xpReward || 100,
      exercises: day?.exercises?.length || 0,
      done,
      rest: Boolean(day?.isRestDay),
      rank: profile?.currentRank || 'E',
      level: profile?.level || 1,
    };
    bridge.pushWidgetData(JSON.stringify(state));
  } catch {
    // Never let widget telemetry break the app shell.
  }
}

/**
 * Wrap the storage write paths so every state mutation immediately refreshes
 * the widget, plus push once at install, on tab re-focus, and on a slow
 * interval as a belt-and-braces fallback.
 */
export function installWidgetSync(): void {
  if (!isNativeApp()) return;

  syncWidget();

  const methods = [
    'saveProfile',
    'saveQuests',
    'saveTrainingProgram',
    'addWorkout',
    'clearActiveWorkoutDraft',
  ] as const;

  for (const method of methods) {
    const storage = HunterStorage as any;
    const original = storage[method];
    if (typeof original !== 'function' || (original as any).__widgetWrapped) continue;
    const wrapped = function (this: unknown, ...args: unknown[]) {
      const result = (original as any).apply(this, args);
      syncWidget();
      return result;
    };
    (wrapped as any).__widgetWrapped = true;
    storage[method] = wrapped;
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncWidget();
  });

  window.setInterval(syncWidget, 60000);
}
