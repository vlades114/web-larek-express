import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  tokens: { token: string }[];
}

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    minlength: [2, 'Имя должно быть не короче 2 символов'],
    maxlength: [30, 'Имя должно быть не длиннее 30 символов'],
    default: 'Ё-мое',
  },
  email: {
    type: String,
    required: [true, 'Email обязателен'],
    unique: true,
    validate: {
      validator: (v: string) => /^\S+@\S+\.\S+$/.test(v),
      message: 'Неверный формат email',
    },
  },
  password: {
    type: String,
    required: [true, 'Пароль обязателен'],
    minlength: [6, 'Пароль должен быть не короче 6 символов'],
    select: false,
  },
  tokens: {
    type: [{ token: String }],
    select: false,
    default: [],
  },
});

userSchema.pre('save', async function callback(next) {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

export default mongoose.model<IUser>('user', userSchema);
