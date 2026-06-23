import { Router } from "express";
import { createOrder } from "../controllers/order.controller";
import { validateOrderBody } from "../middlewares/validate";

const router = Router();

router.post("/order", validateOrderBody, createOrder);

export default router;