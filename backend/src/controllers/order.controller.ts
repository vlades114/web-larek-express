import { Request, Response } from 'express';
import { faker } from '@faker-js/faker';
import mongoose from 'mongoose';
import Product from '../models/product.model';
import { asyncHandler } from '../utils/async-handler';
import { BadRequestError } from '../errors/bad-request-error';

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const { total, items } = req.body;

  const products = [];
  for (const id of items) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new BadRequestError(`Невалидный id товара: ${id}`);
    }
    const product = await Product.findById(id);
    if (!product) {
      throw new BadRequestError(`Товар с id ${id} не найден`);
    }
    if (product.price === null) {
      throw new BadRequestError(`Товар ${product.title} не продается`);
    }
    products.push(product);
  }

  const calculatedTotal = products.reduce(
    (sum, product) => sum + (product.price ?? 0),
    0,
  );

  if (calculatedTotal !== total) {
    throw new BadRequestError('Неверная сумма заказа');
  }

  return res.json({
    id: faker.string.uuid(),
    total: calculatedTotal,
  });
});
