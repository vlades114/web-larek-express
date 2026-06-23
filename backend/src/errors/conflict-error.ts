import { CustomError } from './custom-error';

export class ConflictError extends CustomError {
  constructor(message: string) {
    super(409, message);
  }
}