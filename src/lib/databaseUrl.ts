export function getDatabaseUrl(value: string | undefined): string {
  const connectionString = value?.trim();
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL is not set. Copy .env.example to .env and replace its PostgreSQL connection placeholders.',
    );
  }

  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
  }

  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname || url.pathname.length < 2) {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL with a host and database.');
  }
  if (!url.username || !url.password) {
    throw new Error('DATABASE_URL must include the PostgreSQL username and password.');
  }
  if ([url.username, url.password, url.hostname, url.pathname.slice(1)].some((part) =>
    ['USER', 'PASSWORD', 'HOST', 'DATABASE'].includes(part),
  )) {
    throw new Error('Replace the PostgreSQL placeholders in DATABASE_URL with your database credentials and name.');
  }

  return connectionString;
}
