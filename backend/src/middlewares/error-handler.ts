import { ErrorRequestHandler } from 'express';
import { isCelebrateError } from 'celebrate';
import CustomError from '../errors/custom-error';

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (isCelebrateError(err)) {
    const message = err.details.get('body')?.details[0]?.message
      || err.details.get('params')?.details[0]?.message
      || 'Ошибка валидации';
    return res.status(400).json({ message });
  }

  if (err instanceof CustomError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  return res.status(500).json({ message: 'Server error' });
};

export default errorHandler;
