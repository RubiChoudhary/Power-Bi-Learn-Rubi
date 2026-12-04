import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { validateServerEnv } from "../src/server/config/env";
import { assertSameOrigin } from "../src/server/auth/csrf";
import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import nextConfig from "../next.config";

test("validateServerEnv enforces DATABASE_URL, email verification readiness, and never leaks secrets", () => {
  const missingDb = validateServerEnv({
    NODE_ENV: "production",
  });
  assert.equal(missingDb.valid, false);
  assert.equal(missingDb.checks.hasDatabaseUrl, false);
  assert.ok(missingDb.errors.some((e) => e.includes("DATABASE_URL")));

  const missingEmailInStrictProd = validateServerEnv({
    NODE_ENV: "production",
    DATABASE_URL: "postgresql://user:supersecret@db.example.com:5432/learnrubi?sslmode=require",
    APP_URL: "https://learnrubi.example.com",
    REQUIRE_EMAIL_VERIFICATION: "true",
  });
  assert.equal(missingEmailInStrictProd.valid, false);
  assert.ok(
    missingEmailInStrictProd.errors.some((e) => e.includes("RESEND_API_KEY"))
  );

  // Secret strings must never be echoed back in diagnostics
  const serialized = JSON.stringify(missingEmailInStrictProd);
  assert.equal(serialized.includes("supersecret"), false);

  const validProd = validateServerEnv({
    NODE_ENV: "production",
    DATABASE_URL: "postgresql://user:supersecret@db.example.com:5432/learnrubi?sslmode=require",
    APP_URL: "https://learnrubi.example.com",
    REQUIRE_EMAIL_VERIFICATION: "true",
    RESEND_API_KEY: "re_test_key_hidden",
    EMAIL_FROM: "Learn Rubi <noreply@learnrubi.example.com>",
  });
  assert.equal(validProd.valid, true);
  assert.equal(validProd.errors.length, 0);
  assert.equal(validProd.checks.hasValidDatabaseUrlFormat, true);
  assert.equal(JSON.stringify(validProd).includes("re_test_key_hidden"), false);
});

test("assertSameOrigin accepts Vercel preview/production origins and blocks cross-origin mutations", () => {
  const prevVercel = process.env.VERCEL_URL;
  const prevProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  process.env.VERCEL_URL = "learn-rubi-git-preview.vercel.app";
  process.env.VERCEL_PROJECT_PRODUCTION_URL = "learn-rubi.vercel.app";

  try {
    const allowedPreviewReq = new Request("https://learn-rubi-git-preview.vercel.app/api/progress", {
      method: "POST",
      headers: {
        origin: "https://learn-rubi-git-preview.vercel.app",
        host: "internal.proxy",
      },
    });
    assert.doesNotThrow(() => assertSameOrigin(allowedPreviewReq));

    const blockedCrossOriginReq = new Request("https://learn-rubi.vercel.app/api/admin/users", {
      method: "PATCH",
      headers: {
        origin: "https://attacker.example.com",
        host: "learn-rubi.vercel.app",
      },
    });
    assert.throws(() => assertSameOrigin(blockedCrossOriginReq));
  } finally {
    if (prevVercel === undefined) delete process.env.VERCEL_URL;
    else process.env.VERCEL_URL = prevVercel;

    if (prevProd === undefined) delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    else process.env.VERCEL_PROJECT_PRODUCTION_URL = prevProd;
  }
});

test("next.config.ts configures essential HTTP security headers", async () => {
  assert.equal(typeof nextConfig.headers, "function");
  const headerEntries = await nextConfig.headers!();
  assert.ok(headerEntries.length >= 1);
  const allHeaders = headerEntries.flatMap((entry) => entry.headers);
  const headerNames = new Set(allHeaders.map((h) => h.key.toLowerCase()));

  for (const required of [
    "x-frame-options",
    "x-content-type-options",
    "referrer-policy",
    "permissions-policy",
    "strict-transport-security",
  ]) {
    assert.equal(
      headerNames.has(required),
      true,
      `Missing required security header: ${required}`
    );
  }
});

test("robots.ts blocks private/auth/admin routes and sitemap.ts lists public pages only", () => {
  const robotsConfig = robots();
  const rules = Array.isArray(robotsConfig.rules)
    ? robotsConfig.rules
    : [robotsConfig.rules];
  const disallow = rules.flatMap((r) =>
    Array.isArray(r.disallow) ? r.disallow : r.disallow ? [r.disallow] : []
  );

  for (const privatePath of [
    "/api/",
    "/admin",
    "/editor",
    "/profile",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
    "/unauthorized",
  ]) {
    assert.equal(
      disallow.includes(privatePath),
      true,
      `Expected ${privatePath} to be disallowed in robots.ts`
    );
  }

  const mapEntries = sitemap();
  const urls = mapEntries.map((entry) => new URL(entry.url).pathname);
  assert.equal(urls.includes("/"), true);
  assert.equal(urls.includes("/library"), true);
  assert.equal(urls.includes("/admin"), false);
  assert.equal(urls.includes("/profile"), false);
});

test("Prisma baseline migration exists and contains non-destructive DDL only", () => {
  const lockPath = path.join(
    process.cwd(),
    "prisma",
    "migrations",
    "migration_lock.toml"
  );
  const migrationPath = path.join(
    process.cwd(),
    "prisma",
    "migrations",
    "0001_init",
    "migration.sql"
  );

  assert.equal(fs.existsSync(lockPath), true);
  assert.equal(fs.existsSync(migrationPath), true);

  const sql = fs.readFileSync(migrationPath, "utf8");
  assert.match(sql, /CREATE TABLE/i);
  assert.match(sql, /CREATE INDEX/i);
  assert.equal(/DROP TABLE/i.test(sql), false);
  assert.equal(/TRUNCATE/i.test(sql), false);
});
