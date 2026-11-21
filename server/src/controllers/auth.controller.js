import bcrypt from 'bcryptjs';
import { User } from '../models/user.model.js';
import { generateToken } from '../utils/token.js';
import { successResponse, errorResponse } from '../utils/response.js';

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    // Check if email already registered
    const existing = await User.findOne({ email });
    if (existing) {
      return errorResponse(res, 'An account with this email already exists', 409, 'EMAIL_EXISTS');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      passwordHash,
    });

    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    return successResponse(
      res,
      {
        user: user.toSafeObject(),
        token,
      },
      201
    );
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Retrieve user including passwordHash
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      // Generic message to avoid email enumeration
      return errorResponse(res, 'Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    return successResponse(res, {
      user: user.toSafeObject(),
      token,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    if (!req.currentUser) {
      return errorResponse(res, 'User not found', 404, 'NOT_FOUND');
    }
    return successResponse(res, {
      user: req.currentUser.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res) {
  return successResponse(res, {
    message: 'Logged out successfully',
  });
}
