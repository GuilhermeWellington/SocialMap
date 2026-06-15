import { AppError } from '../../middlewares/error.middleware';

export function handleUpload(file: Express.Multer.File) {
  if (!file) {
    throw new AppError('Nenhum arquivo enviado', 400);
  }

  return {
    url: `/uploads/${file.filename}`,
    filename: file.filename,
    size: file.size,
    mimetype: file.mimetype,
  };
}

export function handleMultipleUpload(files: Express.Multer.File[]) {
  if (!files || !files.length) {
    throw new AppError('Nenhum arquivo enviado', 400);
  }

  return files.map(file => ({
    url: `/uploads/${file.filename}`,
    filename: file.filename,
    size: file.size,
    mimetype: file.mimetype,
  }));
}
