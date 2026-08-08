import * as fs from 'fs';
import * as path from 'path';

/**
 * Removes SCRUM-10 TC-SCRUM-10-012's self-cleaning, run-scoped "no existing baseline" fixture
 * files (see tests/regression/SCRUM-10/TC-SCRUM-10-012.spec.ts) once the entire test run —
 * including all reporters' onEnd() processing (e.g. monocart-reporter's attachment copy in
 * reports/monocart) — has completed.
 *
 * TC-SCRUM-10-012 intentionally deletes its own timestamped baseline PNG so the "no baseline
 * exists yet" precondition holds on every run rather than accumulating baseline images. Deleting
 * it from within the test's own `finally` block raced reporters that read/copy test attachments
 * from disk during onEnd() (which runs after the whole suite finishes, not per-test), so the file
 * could already be gone by the time a reporter tried to read it. Playwright's globalTeardown runs
 * after all reporters have received onEnd(), so performing the deletion here avoids that race
 * while preserving the same "don't accumulate baseline images" intent.
 */
export default async function globalTeardown() {
  const snapshotsDir = path.resolve(
    __dirname,
    'regression/SCRUM-10/TC-SCRUM-10-012.spec.ts-snapshots'
  );

  if (!fs.existsSync(snapshotsDir)) {
    return;
  }

  for (const entry of fs.readdirSync(snapshotsDir)) {
    if (/^home-full-page-no-existing-baseline-\d+.*\.png$/.test(entry)) {
      fs.rmSync(path.join(snapshotsDir, entry), { force: true });
    }
  }
}
