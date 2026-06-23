import mongoose, { Schema } from 'mongoose';
import fs from 'fs';
import path from 'path';
import { config } from '../config';

export interface IProduct {
  title: string;
  image: {
    fileName: string;
    originalName: string;
  };
  category: string;
  description?: string;
  price: number | null;
}

const productSchema = new Schema<IProduct>({
  title: {
    type: String,
    required: [true, 'Название товара обязательно'],
    minlength: [2, 'Название товара должно быть не короче 2 символов'],
    maxlength: [30, 'Название товара должно быть не длиннее 30 символов'],
    unique: true,
    trim: true,
  },
  image: {
    fileName: { type: String, required: true },
    originalName: { type: String, required: true },
  },
  category: {
    type: String,
    required: [true, 'Категория товара обязательна'],
  },
  description: {
    type: String,
  },
  price: {
    type: Number,
    default: null,
  },
});

productSchema.post('findOneAndDelete', function (doc) {
  if (doc?.image?.fileName) {
    const baseName = path.basename(doc.image.fileName);
    const filePath = path.join(
      __dirname, '..', '..', 'public', config.UPLOAD_PATH, baseName,
    );
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
});

export default mongoose.model<IProduct>('product', productSchema);
