import React from 'react';
import { create, act, type ReactTestRenderer } from 'react-test-renderer';
import { Text, TextInput, TouchableOpacity } from 'react-native';
import AuthScreen from '../app/auth';
import { LanguageProvider } from '../../signature/Language';

const mockRouter = { replace: jest.fn() };
const mockUpsert = jest.fn();
const mockVerify = jest.fn();
const mockRpc = jest.fn();
const mockStorage = {
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
};
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'View' }));
jest.mock('../src/hooks/useReducedMotion', () => ({ useReducedMotion: () => true }));
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.requireActual('react').useEffect,
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));
jest.mock('../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      getUser: async () => ({ data: { user: { id: 'user' } } }),
      signInWithOtp: async () => ({ error: null }),
      verifyOtp: (...args: unknown[]) => mockVerify(...args),
    },
    from: () => ({
      select() {
        return this;
      },
      eq() {
        return this;
      },
      limit() {
        return this;
      },
      maybeSingle: async () => ({ data: { gym_id: 'gym' } }),
      upsert: (...args: unknown[]) => mockUpsert(...args),
    }),
    rpc: (...args: unknown[]) => mockRpc(...args),
  },
}));
let screen: ReactTestRenderer;
async function press(title: string) {
  const element = screen.root
    .findAllByType(TouchableOpacity)
    .find((b) => b.findAllByType(Text).some((t) => t.props.children === title));
  if (!element) throw new Error('No button ' + title);
  await act(async () => {
    await element.props.onPress();
  });
}
async function input(label: string, text: string) {
  const field = screen.root
    .findAllByType(TextInput)
    .find((t) => t.props.accessibilityLabel === label);
  if (!field) throw new Error('No field ' + label);
  await act(async () => {
    field.props.onChangeText(text);
  });
}
beforeEach(async () => {
  jest.clearAllMocks();
  mockStorage.getItem.mockResolvedValue('en');
  mockVerify.mockResolvedValue({ error: null });
  mockUpsert.mockResolvedValue({ error: null });
  mockRpc.mockResolvedValue({ error: null });
  await act(async () => {
    screen = create(
      <LanguageProvider storage={mockStorage}>
        <AuthScreen />
      </LanguageProvider>,
    );
  });
});
afterEach(() => {
  act(() => screen.unmount());
});
it('sends the final six digits once and lets new members retry a failed profile save', async () => {
  await input('First name', 'Kai');
  await input('Phone number', '+15555550123');
  await press('Continue →');
  await input('Verification code', '12345');
  expect(mockVerify).not.toHaveBeenCalled();
  await input('Verification code', '123456');
  expect(mockVerify).toHaveBeenCalledTimes(1);
  expect(mockVerify).toHaveBeenCalledWith({ phone: '+15555550123', token: '123456', type: 'sms' });
  expect(mockRouter.replace).not.toHaveBeenCalled();
  await press('Get Stronger');
  mockUpsert.mockResolvedValueOnce({ error: { message: 'offline' } });
  await press('Beginner');
  expect(mockRouter.replace).not.toHaveBeenCalled();
  await press('Beginner');
  expect(mockUpsert).toHaveBeenCalledWith(
    { goal: 'strength', experience: 'beginner', gym_id: 'gym', profile_id: 'user' },
    { onConflict: 'gym_id,profile_id' },
  );
  expect(mockRouter.replace).toHaveBeenCalledWith('/(tabs)');
});
it('handles returning Spanish speakers and an invalid code without repeating setup', async () => {
  await press('Español');
  await press('¿Ya eres miembro? Inicia sesión');
  await input('Número de teléfono', '+15555550123');
  await press('Continuar →');
  mockVerify.mockResolvedValueOnce({ error: new Error('Invalid code') });
  await input('Código de verificación', '123456');
  expect(mockRouter.replace).not.toHaveBeenCalled();
  await input('Código de verificación', '987654');
  expect(mockRouter.replace).toHaveBeenCalledTimes(1);
  expect(mockUpsert).not.toHaveBeenCalled();
});
