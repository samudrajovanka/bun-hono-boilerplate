import { Hono } from 'hono';
import { userController } from '@/containers/user';

const userRoute = new Hono();

userRoute.get('/', ...userController.getUsers());
userRoute.get('/:id', ...userController.getById());

export default userRoute;
