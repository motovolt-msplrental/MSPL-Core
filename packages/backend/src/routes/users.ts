import { Router, Request, Response } from 'express';
import { createApiResponse, createErrorResponse, HTTP_STATUS } from '@mspl/shared';
import prisma from '../lib/prisma.js';
import { hashPassword } from '../lib/password.js';

const usersRouter = Router();

const userSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

// GET /api/users - List all users (paginated)
usersRouter.get('/', async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize as string) || 20));
    const skip = (page - 1) * pageSize;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        select: userSelect,
      }),
      prisma.user.count(),
    ]);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: users,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(createErrorResponse('Failed to fetch users'));
  }
});

// GET /api/users/:id - Get user by ID
usersRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: userSelect,
    });

    if (!user) {
      res.status(HTTP_STATUS.NOT_FOUND).json(createErrorResponse('User not found'));
      return;
    }

    res.status(HTTP_STATUS.OK).json(createApiResponse(user));
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(createErrorResponse('Failed to fetch user'));
  }
});

// POST /api/users - Create a new user
usersRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { email, name, password } = req.body;

    if (!email) {
      res.status(HTTP_STATUS.BAD_REQUEST).json(createErrorResponse('Email is required'));
      return;
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(HTTP_STATUS.CONFLICT).json(createErrorResponse('A user with this email already exists'));
      return;
    }

    const hashed = password ? await hashPassword(password) : '';

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashed,
      },
      select: userSelect,
    });

    res.status(HTTP_STATUS.CREATED).json(createApiResponse(user, 'User created successfully'));
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(createErrorResponse('Failed to create user'));
  }
});

// PUT /api/users/:id - Update a user
usersRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const { name, email } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!existingUser) {
      res.status(HTTP_STATUS.NOT_FOUND).json(createErrorResponse('User not found'));
      return;
    }

    if (email && email !== existingUser.email) {
      const emailTaken = await prisma.user.findUnique({ where: { email } });
      if (emailTaken) {
        res.status(HTTP_STATUS.CONFLICT).json(createErrorResponse('Email is already in use'));
        return;
      }
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { name, email },
      select: userSelect,
    });

    res.status(HTTP_STATUS.OK).json(createApiResponse(user, 'User updated successfully'));
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(createErrorResponse('Failed to update user'));
  }
});

// DELETE /api/users/:id - Delete a user
usersRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const existingUser = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: { id: true },
    });
    if (!existingUser) {
      res.status(HTTP_STATUS.NOT_FOUND).json(createErrorResponse('User not found'));
      return;
    }

    await prisma.user.delete({ where: { id: req.params.id } });

    res.status(HTTP_STATUS.OK).json(createApiResponse(null, 'User deleted successfully'));
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(createErrorResponse('Failed to delete user'));
  }
});

export default usersRouter;
