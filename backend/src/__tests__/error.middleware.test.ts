import { Request, Response, NextFunction } from 'express';
import { AppError, errorHandler } from '../middlewares/error.middleware';

jest.mock('../config/logger', () => ({
  logger: { error: jest.fn() },
}));

describe('ErrorMiddleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockNext = jest.fn();
  });

  describe('AppError', () => {
    it('should create operational error with status code', () => {
      const error = new AppError('Not found', 404);

      expect(error.message).toBe('Not found');
      expect(error.statusCode).toBe(404);
      expect(error.isOperational).toBe(true);
    });

    it('should default to 400 status code', () => {
      const error = new AppError('Bad request');

      expect(error.statusCode).toBe(400);
    });
  });

  describe('errorHandler', () => {
    it('should handle AppError with its status code', () => {
      const error = new AppError('Custom error', 422);

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(422);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Custom error' });
    });

    it('should handle unknown errors as 500', () => {
      const error = new Error('Unexpected');

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Erro interno do servidor' });
    });
  });
});
