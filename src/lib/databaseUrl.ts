export function getDatabaseUrl(value: string | undefined): string {
  if (!value?.trim()) {
    throw new Error(
      'DATABASE_URL is missing. Copy .env.example to .env and replace every PostgreSQL placeholder.',
    );
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
  }

  if (url.protocol !== 'postgresql:' && url.protocol !== 'postgresql+pg:' && url.protocol !== 'postgres:' && url.protocol !== 'postgres+pg:') {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
  }

  const username = url.username;
  const password = url.password;
  if (!username || !password || !url.hostname || url.pathname === '/' || !url.pathname.slice(1)) {
    throw new Error('DATABASE_URL must include a username and password plus a PostgreSQL host and database name.');
  }

  const placeholderPattern = /^(?:user|password|host|database)$/i;
  if (
    placeholderPattern.test(decodeURIComponent(username)) ||
    placeholderPattern.test(decodeURIComponent(password)) ||
    placeholderPattern.test(decodeURIComponent(url.hostname)) ||
    placeholderPattern.test(decodeURIComponent(url.pathname.slice(1)))
  ) {
    throw new Error('Replace the PostgreSQL placeholders in DATABASE_URL before starting the app.');
  }

  return value;
}
