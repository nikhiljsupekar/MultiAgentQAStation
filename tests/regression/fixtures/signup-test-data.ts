/**
 * test@test.com is confirmed live (not assumed) to already be registered
 * on automationexercise.com's shared public database — used directly for
 * the duplicate-email negative case rather than a fixture we'd have to
 * pre-register ourselves.
 */
export function uniqueEmail(tag: string): string {
  return `qastation.${tag}.${Date.now()}@example.com`;
}

export const signupTestData = {
  validName: 'QA Station Test',
  alreadyRegisteredEmail: 'test@test.com',
  malformedEmail: 'not-an-email',
  password: 'Testpass123!',
};
