export default () => {
  // Construct DATABASE_URL from individual components
  const DB_HOST = process.env.DB_HOST || '127.0.0.1';
  const DB_PORT = process.env.DB_PORT || '3306';
  const DB_USER = process.env.DB_USER || 'root';
  const DB_PASSWORD = process.env.DB_PASSWORD || 'root';
  const DB_NAME = process.env.DB_NAME || 'kinote';

  const DATABASE_URL = `mysql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;

  return {
    database: {
      host: DB_HOST,
      port: parseInt(DB_PORT, 10),
      user: DB_USER,
      password: DB_PASSWORD,
      name: DB_NAME,
      url: DATABASE_URL,
    },
    jwt: {
      secret:
        process.env.JWT_SECRET ||
        (() => {
          if (process.env.NODE_ENV === 'production') {
            throw new Error('JWT_SECRET must be set in production environment');
          }
          return 'development-secret-key-change-in-production';
        })(),
      expiresIn: process.env.JWT_EXPIRATION || '7d',
    },
    smtp: {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
      from: process.env.SMTP_FROM || '',
    },
    app: {
      url: process.env.APP_URL || 'http://localhost:3000',
      port: parseInt(process.env.APP_PORT || '3000', 10),
      frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3001',
      verificationPath: process.env.VERIFICATION_PATH || '/auth/verify-email',
      resetPasswordPath:
        process.env.RESET_PASSWORD_PATH || '/auth/reset-password',
    },
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
    },
  };
};
