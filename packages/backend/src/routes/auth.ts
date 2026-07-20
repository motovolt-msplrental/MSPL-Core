import { Router, Request, Response } from 'express';
import { createApiResponse, createErrorResponse, HTTP_STATUS } from '@mspl/shared';
import prisma from '../lib/prisma.js';
import { hashPassword, comparePassword } from '../lib/password.js';
import { signToken } from '../lib/jwt.js';
import { authenticate } from '../middleware/auth.js';

const authRouter = Router();

// ─── POST /api/auth/register ──────────────────────────────
authRouter.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    // ── Validation ────────────────────────────────────────
    if (!email || !password) {
      res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json(createErrorResponse('Email and password are required'));
      return;
    }

    if (typeof email !== 'string' || !email.includes('@')) {
      res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json(createErrorResponse('A valid email address is required'));
      return;
    }

    if (password.length < 8) {
      res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json(createErrorResponse('Password must be at least 8 characters'));
      return;
    }

    // ── Duplicate check ───────────────────────────────────
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res
        .status(HTTP_STATUS.CONFLICT)
        .json(createErrorResponse('A user with this email already exists'));
      return;
    }

    // ── Create user ───────────────────────────────────────
    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: { email, name: name ?? null, password: hashedPassword },
    });

    const token = signToken({ sub: user.id, email: user.email, role: user.role });

    res.status(HTTP_STATUS.CREATED).json(
      createApiResponse(
        {
          user: { id: user.id, email: user.email, name: user.name, role: user.role },
          token,
        },
        'User registered successfully',
      ),
    );
  } catch (error) {
    console.error('Registration error:', error);
    res
      .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
      .json(createErrorResponse('Registration failed'));
  }
});

// ─── POST /api/auth/login ─────────────────────────────────
authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json(createErrorResponse('Email and password are required'));
      return;
    }

    // ── Lookup user ───────────────────────────────────────
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res
        .status(HTTP_STATUS.UNAUTHORIZED)
        .json(createErrorResponse('Invalid email or password'));
      return;
    }

    // ── Verify password ───────────────────────────────────
    const valid = await comparePassword(password, user.password);
    if (!valid) {
      res
        .status(HTTP_STATUS.UNAUTHORIZED)
        .json(createErrorResponse('Invalid email or password'));
      return;
    }

    const token = signToken({ sub: user.id, email: user.email, role: user.role });

    res.status(HTTP_STATUS.OK).json(
      createApiResponse(
        {
          user: { id: user.id, email: user.email, name: user.name, role: user.role },
          token,
        },
        'Login successful',
      ),
    );
  } catch (error) {
    console.error('Login error:', error);
    res
      .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
      .json(createErrorResponse('Login failed'));
  }
});

// ─── GET /api/auth/me — Protected route example ───────────
authRouter.get('/me', authenticate, async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });

    if (!user) {
      res
        .status(HTTP_STATUS.NOT_FOUND)
        .json(createErrorResponse('User not found'));
      return;
    }

    res.status(HTTP_STATUS.OK).json(createApiResponse(user));
  } catch (error) {
    console.error('Error fetching current user:', error);
    res
      .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
      .json(createErrorResponse('Failed to fetch user'));
  }
});

export default authRouter;
