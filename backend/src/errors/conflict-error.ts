import CustomError from './custom-error';

export default class ConflictError extends CustomError {
  constructor(message: string) {
    super(409, message);
  }
}
