import { Hono } from 'hono';
import { app as appConfig } from '@/config/app';
import { assertEnv } from '@/config/env';
import { setupMiddlewares } from '@/framework/middlewares/setup';
import routes from '@/framework/routes';
import NotFoundError from '@/shared/exceptions/NotFoundError';
import {
	clientErrorResponse,
	errorHandler,
} from '@/shared/utils/helpers/response';

assertEnv();

const app = new Hono();

setupMiddlewares(app);

app.route('/', routes);

app.notFound((c) => {
	return c.json(clientErrorResponse(new NotFoundError('Page not found')), 404);
});
app.onError(errorHandler);

export default {
	port: appConfig.port,
	fetch: app.fetch,
};
