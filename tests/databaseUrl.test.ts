import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getDatabaseUrl } from '../src/lib/databaseUrl';

describe('PostgreSQL connection configuration', () => {
  it('explains how to configure a missing database URL', () => {
    assert.throws(() => getDatabaseUrl(undefined), /Copy \.env\.example to \.env/);
  });

  it('rejects invalid and non-PostgreSQL URLs', () => {
    assert.throws(() => getDatabaseUrl('not-a-url'), /valid PostgreSQL connection URL/);
    assert.throws(() => getDatabaseUrl('file:./dev.db'), /valid PostgreSQL connection URL/);
    assert.throws(() => getDatabaseUrl('postgresql://localhost:5432/cosmetics'), /username and password/);
    assert.throws(
      () => getDatabaseUrl('postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require'),
      /Replace the PostgreSQL placeholders/,
    );
  });

  it('accepts a complete PostgreSQL connection URL without exposing it in errors', () => {
    const url = 'postgresql://store-user:private-value@db.example.com:5432/store?sslmode=require';
    assert.equal(getDatabaseUrl(url), url);
  });
});
