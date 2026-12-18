/** @jest-environment node */
it('retains 15 minute limits through cleanup and permits retries after expiry', () => {
  jest.useFakeTimers();
  try {
    jest.isolateModules(() => {
      const { checkRateLimit } = jest.requireActual<typeof import('../rateLimit')>('../rateLimit');
      const tryAgain = () => checkRateLimit('test-otp', 1, 900_000);
      expect(tryAgain()).toBeNull();
      jest.advanceTimersByTime(300_000);
      const blocked = tryAgain();
      expect(blocked?.status).toBe(429);
      expect(blocked?.headers.get('Retry-After')).toBe('600');
      jest.advanceTimersByTime(600_000);
      expect(tryAgain()).toBeNull();
    });
  } finally {
    jest.useRealTimers();
  }
});
