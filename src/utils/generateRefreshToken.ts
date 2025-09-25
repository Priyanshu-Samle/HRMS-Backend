import jwt from 'jsonwebtoken';

const generateRefreshToken = (id: string) => {
  const secret = process.env.REFRESH_TOKEN_SECRET || 'dev-refresh-secret';
  return jwt.sign({ id }, secret, { expiresIn: '30d' });
};

export default generateRefreshToken;
