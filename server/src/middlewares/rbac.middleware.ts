import { Request, Response, NextFunction } from 'express';
import { ApiError, catchAsync } from '../utils';

/**
 * RBAC Middleware — restricts access to specific roles.
 * Usage: authorize('owner', 'admin')
 */
export const authorize = (...allowedRoles: string[]) => {
  return catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const userRole = (req.user as any).role;
    if (!allowedRoles.includes(userRole)) {
      throw new ApiError(403, `Access denied. Required role: ${allowedRoles.join(' or ')}`);
    }

    next();
  });
};
