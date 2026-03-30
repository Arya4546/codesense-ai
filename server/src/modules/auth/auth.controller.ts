import { Request, Response } from 'express';
import { catchAsync, ApiResponse } from '../../utils';
import * as authService from './auth.service';

export const register = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);
  return ApiResponse.created(res, result, 'User registered successfully');
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.loginUser(req.body);
  return ApiResponse.success(res, result, 'Login successful');
});

export const getMe = catchAsync(async (req: Request, res: Response) => {
  // req.user is populated by the protect middleware
  return ApiResponse.success(res, req.user, 'Current user retrieved');
});
