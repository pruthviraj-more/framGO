import { test, describe } from 'node:test';
import assert from 'node:assert';
import { loginSchema, registerSchema, paymentSchema } from '../src/utils/validation';

describe('OWASP Runtime Schema Validation Unit Tests', () => {
  test('Login schema passes on valid athlete credentials', () => {
    const valid = { email: 'athlete@kineticlab.io', password: 'Password123!', rememberMe: true };
    const res = loginSchema.safeParse(valid);
    assert.strictEqual(res.success, true);
  });

  test('Login schema rejects malformed email and short password', () => {
    const invalid = { email: 'notanemail', password: 'short' };
    const res = loginSchema.safeParse(invalid);
    assert.strictEqual(res.success, false);
    if (!res.success) {
      assert.strictEqual(res.error.errors.length >= 2, true);
    }
  });

  test('Register schema enforces uppercase, number, and discipline constraints', () => {
    const validRegistration = {
      firstName: 'Elena',
      lastName: 'Rostova',
      email: 'elena.rostova@crossfit.com',
      phone: '+15128904412',
      password: 'StrongPassword99',
      discipline: 'crossfit',
      termsAccepted: true,
    };
    const res = registerSchema.safeParse(validRegistration);
    assert.strictEqual(res.success, true);
  });

  test('Payment schema validates 16-digit card and MM/YY expiry format', () => {
    const validCard = {
      cardNumber: '4242424242424242',
      cardHolder: 'Marcus Vance',
      expiry: '12/28',
      cvv: '884',
    };
    const res = paymentSchema.safeParse(validCard);
    assert.strictEqual(res.success, true);

    const invalidExpiry = {
      ...validCard,
      expiry: '19/99',
    };
    const res2 = paymentSchema.safeParse(invalidExpiry);
    assert.strictEqual(res2.success, false);
  });
});
