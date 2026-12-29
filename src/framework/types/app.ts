import type { RequestIdVariables } from '@/framework/middlewares/request-id';

export type AppVariables = RequestIdVariables;

export type AppEnv = { Variables: AppVariables };
