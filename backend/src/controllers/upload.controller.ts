import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/async-handler';
import BadRequestError from '../errors/bad-request-error';

const uploadFile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.file) {
    return next(new BadRequestError('Файл не загружен'));
  }

  return res.json({
    fileName: `/images/${req.file.filename}`,
    originalName: req.file.originalname,
  });
});

export default uploadFile;
