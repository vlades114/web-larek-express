import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import ms from 'ms';
import User from '../models/user.model';
import asyncHandler from '../utils/async-handler';
import UnauthorizedError from '../errors/unauthorized-error';
import NotFoundError from '../errors/not-found-error';
import ConflictError from '../errors/conflict-error';

const { NODE_ENV, JWT_SECRET } = process.env;
const secret = (
  NODE_ENV === 'production' ? JWT_SECRET : 'dev-secret'
) as string;

const generateTokens = (_id: string) => {
  const accessToken = jwt.sign({ _id }, secret, {
    expiresIn: (process.env.AUTH_ACCESS_TOKEN_EXPIRY
      || '10m') as jwt.SignOptions['expiresIn'],
  });
  const refreshToken = jwt.sign({ _id }, secret, {
    expiresIn: (process.env.AUTH_REFRESH_TOKEN_EXPIRY
      || '7d') as jwt.SignOptions['expiresIn'],
  });
  return { accessToken, refreshToken };
};

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password +tokens');
  if (!user) {
    throw new UnauthorizedError('Неверная почта или пароль');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Неверная почта или пароль');
  }

  const { accessToken, refreshToken } = generateTokens(user._id.toString());

  user.tokens = user.tokens.concat({ token: refreshToken });
  await user.save();

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: ms(
      (process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d') as ms.StringValue,
    ),
    path: '/',
  });

  return res.json({
    user: { email: user.email, name: user.name },
    success: true,
    accessToken,
  });
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  try {
    const user = await User.create({ name, email, password });
    const { accessToken, refreshToken } = generateTokens(user._id.toString());

    user.tokens = user.tokens.concat({ token: refreshToken });
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: ms(
        (process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d') as ms.StringValue,
      ),
      path: '/',
    });

    return res.status(201).json({
      user: { email: user.email, name: user.name },
      success: true,
      accessToken,
    });
  } catch (err: unknown) {
    if (err instanceof Error && (err as any).code === 11000) {
      throw new ConflictError('Пользователь с таким email уже существует');
    }
    throw err;
  }
});

export const getCurrentUser = asyncHandler(
  async (req: Request, res: Response) => {
    const { _id } = (req as any).user;

    const user = await User.findById(_id);
    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    return res.json({
      user: { email: user.email, name: user.name },
      success: true,
    });
  },
);

export const refreshAccessToken = asyncHandler(
  async (req: Request, res: Response) => {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      throw new UnauthorizedError('Необходима авторизация');
    }

    let payload: { _id: string };
    try {
      payload = jwt.verify(refreshToken, secret) as { _id: string };
    } catch {
      throw new UnauthorizedError('Невалидный токен');
    }

    const user = await User.findById(payload._id).select('+tokens');
    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    const tokenExists = user.tokens.some((t) => t.token === refreshToken);
    if (!tokenExists) {
      throw new UnauthorizedError('Невалидный токен');
    }

    const tokens = generateTokens(user._id.toString());

    user.tokens = user.tokens.map(
      (t) => (t.token === refreshToken ? { token: tokens.refreshToken } : t),
    );
    await user.save();

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: ms(
        (process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d') as ms.StringValue,
      ),
      path: '/',
    });

    return res.json({
      user: { email: user.email, name: user.name },
      success: true,
      accessToken: tokens.accessToken,
    });
  },
);

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) {
    throw new UnauthorizedError('Необходима авторизация');
  }

  let payload: { _id: string };
  try {
    payload = jwt.verify(refreshToken, secret) as { _id: string };
  } catch {
    throw new UnauthorizedError('Невалидный токен');
  }

  const user = await User.findById(payload._id).select('+tokens');
  if (!user) {
    throw new NotFoundError('Пользователь не найден');
  }

  user.tokens = user.tokens.filter((t) => t.token !== refreshToken);
  await user.save();

  res.cookie('refreshToken', '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 0,
    path: '/',
  });

  return res.json({ success: true });
});
