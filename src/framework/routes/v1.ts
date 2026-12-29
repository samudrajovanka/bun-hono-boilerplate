import { Hono } from 'hono';
import type { AppEnv } from '@/framework/types/app';

// [IMPORT_ROUTE_START]
import projectRoute from '@/modules/project/route';
import userRoute from '@/modules/user/route';

// [IMPORT_ROUTE_END]

const v1Routes = new Hono<AppEnv>();

// [ROUTE_REGISTRATION_START]
v1Routes.route('/projects', projectRoute);
v1Routes.route('/user', userRoute);
// [ROUTE_REGISTRATION_END]

export default v1Routes;
