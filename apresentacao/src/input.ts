// Mapeamento e janela antirrepetição adaptados de workshop-ti-juparana/src/core/input.ts.
export const bindings = {
  next: ['ArrowRight', 'ArrowDown', 'PageDown'],
  back: ['ArrowLeft', 'ArrowUp', 'PageUp'],
  blackout: ['b', '.', 'w', ','],
  pause: ['p', ' '],
  fullscreen: ['f'],
  presenter: ['Shift+s'],
  reset: ['Shift+Home'],
} as const;
export type Action = keyof typeof bindings;

export function bindInput(dispatch: (action: Action) => void) {
  const last = new Map<Action, number>();
  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.defaultPrevented) return;
    if (event.key === ' ' && event.target instanceof HTMLButtonElement) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const chord = event.shiftKey ? `Shift+${key}` : key;
    const action = Object.entries(bindings).find(([, keys]) => (keys as readonly string[]).includes(chord))?.[0] as Action | undefined;
    if (!action) return;
    event.preventDefault();
    const now = performance.now();
    if (event.repeat || now - (last.get(action) ?? -Infinity) < 220) return;
    last.set(action, now);
    dispatch(action);
  });
}
