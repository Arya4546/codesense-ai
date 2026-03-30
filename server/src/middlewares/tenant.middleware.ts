import { Request, Response, NextFunction } from 'express';
import { ApiError, catchAsync } from '../utils';

/**
 * Tenant Scoping Middleware — restricts data access to the user's organization.
 * Attaches req.orgId for downstream queries.
 */

declare global {
  namespace Express {
    interface Request {
      orgId?: string;
    }
  }
}

export const scopeToOrg = catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const orgId = (req.user as any).organizationId;
  if (!orgId) {
    throw new ApiError(403, 'User is not associated with any organization');
  }

  req.orgId = orgId;
  next();
});
