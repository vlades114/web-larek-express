import { celebrate, Joi, Segments } from 'celebrate';

export const validateProductBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    title: Joi.string().min(2).max(30).required()
      .messages({
        'string.min': 'Название товара должно быть не короче 2 символов',
        'string.max': 'Название товара должно быть не длиннее 30 символов',
        'any.required': 'Название товара обязательно',
      }),
    image: Joi.object({
      fileName: Joi.string().required(),
      originalName: Joi.string().required(),
    }).required(),
    category: Joi.string().required(),
    description: Joi.string().allow(''),
    price: Joi.number().allow(null),
  }),
});

export const validateProductUpdateBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    title: Joi.string().min(2).max(30),
    image: Joi.object({
      fileName: Joi.string(),
      originalName: Joi.string(),
    }),
    category: Joi.string(),
    description: Joi.string().allow(''),
    price: Joi.number().allow(null),
  }).min(1),
});

export const validateOrderBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    payment: Joi.string().valid('card', 'online').required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
    total: Joi.number().required(),
    items: Joi.array().items(Joi.string()).min(1).required(),
  }),
});

export const validateObjId = celebrate({
  [Segments.PARAMS]: Joi.object().keys({
    productId: Joi.string().length(24).hex().required(),
  }),
});

export const validateAuthBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    email: Joi.string().email().required().messages({
      'string.email': 'Неверный формат email',
      'any.required': 'Email обязателен',
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Пароль должен быть не короче 6 символов',
      'any.required': 'Пароль обязателен',
    }),
  }),
});

export const validateRegisterBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    name: Joi.string().min(2).max(30).default('Ё-мое'),
    email: Joi.string().email().required().messages({
      'string.email': 'Неверный формат email',
      'any.required': 'Email обязателен',
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Пароль должен быть не короче 6 символов',
      'any.required': 'Пароль обязателен',
    }),
  }),
});
