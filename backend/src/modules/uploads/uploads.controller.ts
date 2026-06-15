import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as uploadService from './uploads.service';

export async function upload(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = uploadService.handleUpload(req.file!);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function uploadMultiple(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const files = uploadService.handleMultipleUpload(req.files as Express.Multer.File[]);
    res.status(201).json({ files });
  } catch (err) {
    next(err);
  }
}
