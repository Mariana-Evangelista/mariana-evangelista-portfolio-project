import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "@playwright/test";

const workflow = readFileSync(
  resolve(".github/workflows/ci.yml"),
  "utf8",
);

test.describe("CI workflow", () => {
  test("runs the quality gate and the non-visual e2e suite", () => {
    test.skip(
      test.info().project.name !== "desktop",
      "The workflow contract only needs to run once.",
    );

    expect(workflow).toContain("branches: [master, develop]");
    expect(workflow).toContain("npm ci");
    expect(workflow).toContain("npm run lint");
    expect(workflow).toContain("npm run typecheck");
    expect(workflow).toContain("npm run build");
    expect(workflow).toContain(
      "npx playwright install --with-deps chromium webkit",
    );
    expect(workflow).toContain("npm run test:e2e:ci");
  });
});
