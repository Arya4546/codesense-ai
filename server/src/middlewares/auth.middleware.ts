import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { User } from '../modules';
import { ApiError, catchAsync } from "../utils";

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}
export const protect = catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    throw new ApiError(401, 'Not authorized, no token provided');
  }
  try {
    const decoded = verifyToken(token);
    const user = await User.findByPk(decoded.id);
    if (!user) {
      throw new ApiError(401, 'User belonging to this token no longer exists');
    }
    req.user = user;
    next();
  } catch (error) {
    throw new ApiError(401, 'Not authorized, token failed');
  }
});