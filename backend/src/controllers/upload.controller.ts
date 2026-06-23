import { Request, Response } from 'express';
import asyncHandler from '../utils/async-handler';

const uploadFile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Файл не загружен' });
  }

  return res.json({
    fileName: `/images/${req.file.filename}`,
    originalName: req.file.originalname,
  });
});

export default uploadFile;
