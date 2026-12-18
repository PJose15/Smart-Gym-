import React from 'react';
import { create, act, type ReactTestRenderer } from 'react-test-renderer';
import { LanguageProvider } from '../../signature/Language';
import { QuietHoursPicker } from '../src/components/QuietHoursPicker';

it('offers the full local day and leaves the picker open after a failed save', async () => {
  const save = jest.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  let screen!: ReactTestRenderer;
  await act(async () => {
    screen = create(
      <LanguageProvider storage={{ getItem: async () => 'es', setItem: async () => {} }}>
        <QuietHoursPicker start="22:00:00" end="07:00:00" disabled={false} onSave={save} />
      </LanguageProvider>,
    );
  });
  const buttons = () =>
    screen.root.findAll(
      (element) =>
        element.props.accessibilityRole === 'button' && typeof element.props.onPress === 'function',
      { deep: false },
    );
  const button = (label: string) => buttons().find((b) => b.props.accessibilityLabel === label);
  await act(async () => {
    button('Desde 22:00')!.props.onPress();
  });
  expect(buttons().filter((b) => /^\d\d:00$/.test(b.props.accessibilityLabel))).toHaveLength(24);
  expect(button('07:00')!.props.disabled).toBe(true);
  await act(async () => {
    await button('23:00')!.props.onPress();
  });
  expect(save).toHaveBeenCalledWith('start', '23:00:00');
  expect(button('23:00')).toBeDefined();
  await act(async () => {
    await button('23:00')!.props.onPress();
  });
  expect(button('23:00')).toBeUndefined();
  act(() => screen.unmount());
});
