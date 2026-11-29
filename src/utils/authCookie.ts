import type { Response, CookieOptions } from 'express';

export const AUTH_COOKIE_NAME =
  process.env.COOKIE_NAME || 'accessToken';

const sameSiteValue = (
  process.env.COOKIE_SAME_SITE || 'lax'
).toLowerCase();

const sameSite: CookieOptions['sameSite'] =
  sameSiteValue === 'strict' ||
  sameSiteValue === 'none' ||
  sameSiteValue === 'lax'
    ? sameSiteValue
    : 'lax';

const maxAgeMs =
  Number(process.env.COOKIE_MAX_AGE_MS) || 86400000;

const commonCookieOptions: CookieOptions = {
  httpOnly: true,
  secure:
    process.env.NODE_ENV === 'production' ||
    sameSite === 'none',
  sameSite,
  path: '/',
};

export const setAuthCookie = (
  res: Response,
  token: string
): void => {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...commonCookieOptions,
    maxAge: maxAgeMs,
  });
};

export const clearAuthCookie = (res: Response): void => {
  res.clearCookie(AUTH_COOKIE_NAME, commonCookieOptions);
};