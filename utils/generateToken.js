import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || process.env.hashKey || 'modst_dev_secret_change_me';
  return jwt.sign({ id }, secret, { expiresIn: '30d' });
};

export default generateToken;
