import type {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from 'express';

type AsyncHandlerFunction = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

export const asyncHandler = (
  fn: AsyncHandlerFunction
): RequestHandler => {
  return (req, res, next) => {
    void fn(req, res, next).catch(next);
  };
};