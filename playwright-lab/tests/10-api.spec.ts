// API tests with request. The task: https://qa-practice.vercel.app/#/playwright/pw-api
import { test, expect } from '@playwright/test';

test('the profile needs a login', async ({ request }) => {
  const login = await request.post('/api/v1/auth/login', {
    data: { email: 'alice@example.com', password: 'Passw0rd!' },
  });
  const { token } = await login.json();

  throw new Error('now use the token');
});
