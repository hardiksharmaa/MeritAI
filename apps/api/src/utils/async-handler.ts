import type { NextFunction, Request, Response } from 'express';

export const asyncHandler = <T>(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<T>,
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    handler(req, res, next).catch(next);
  };
};
