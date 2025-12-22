import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
import express from 'express';
import v1Router from './router/v1';
import cors from 'cors';
import { initPassport } from './passport';
import authRoute from './router/auth';
import session from 'express-session';
import passport from 'passport';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { COOKIE_MAX_AGE } from './consts';

const envPaths = [
  path.resolve(__dirname, '../.env'),
  path.resolve(__dirname, '../../../../packages/db/.env'),
  path.resolve(__dirname, '../../../../.env'),
];

for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    break;
  }
}

if (!process.env.DATABASE_URL) {
  dotenv.config();
}

const app = express();

const allowedHostsEnv = process.env.ALLOWED_HOSTS || 'http://localhost:5173';
const parsedHosts = allowedHostsEnv
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

const isDevelopment = process.env.NODE_ENV !== 'production';
const corsOriginFunction = (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
  if (!origin) {
    return callback(null, true);
  }

  if (isDevelopment) {
    if (origin.includes(':5173') || origin.includes('localhost') || origin.match(/^http:\/\/\d+\.\d+\.\d+\.\d+:5173$/)) {
      return callback(null, true);
    }
  }

  if (parsedHosts.includes('*') || parsedHosts.length === 0) {
    return callback(null, true);
  }

  if (parsedHosts.includes(origin)) {
    return callback(null, true);
  }

  callback(new Error('Not allowed by CORS'));
};

const corsOptions = {
  origin: isDevelopment ? corsOriginFunction : parsedHosts,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json());
app.use(cookieParser());

console.log('DATABASE_URL visible?', !!process.env.DATABASE_URL);

app.use(
  session({
    secret: process.env.COOKIE_SECRET || 'keyboard cat',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      sameSite: 'lax',
      maxAge: COOKIE_MAX_AGE,
    },
  })
);


initPassport();
app.use(passport.initialize());
app.use(passport.session());

app.use('/auth', authRoute);
app.use('/v1', v1Router);


const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  console.log(`Server is accessible from network on port ${PORT}`);
});
