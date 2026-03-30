import { Request, Response } from 'express';
import { catchAsync, ApiResponse, ApiError } from '../../utils';
import * as userService from './user.service';

export const updateProfile = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Unauthorized');

  const updatedUser = await userService.updateProfile(req.user.id, req.body);
  return ApiResponse.success(res, updatedUser, 'Profile updated successfully');
});

export const getMembers = catchAsync(async (req: Request, res: Response) => {
  if (!req.user || !req.user.organizationId) {
    throw new ApiError(403, 'User does not belong to any organization');
  }

  const members = await userService.getOrganizationMembers(req.user.organizationId);
  return ApiResponse.success(res, members, 'Organization members retrieved');
});

export const getOrganization = catchAsync(async (req: Request, res: Response) => {
  if (!req.user || !req.user.organizationId) {
    throw new ApiError(403, 'User does not belong to any organization');
  }

  const org = await userService.getOrganizationDetails(req.user.organizationId);
  return ApiResponse.success(res, org, 'Organization details retrieved');
});
