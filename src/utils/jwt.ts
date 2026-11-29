import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is missing from environment variables');
}

const JWT_EXPIRES_IN = (
  process.env.JWT_EXPIRES_IN || '1d'
) as SignOptions['expiresIn'];

export const generateAccessToken = (userId: string): string => {
  return jwt.sign(
    {
      sub: userId,
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
    }
  );
};

export const verifyAccessToken = (token: string): JwtPayload => {
  const decoded = jwt.verify(token, JWT_SECRET);

  if (typeof decoded === 'string' || typeof decoded.sub !== 'string') {
    throw new Error('Invalid JWT payload');
  }

  return decoded;
};