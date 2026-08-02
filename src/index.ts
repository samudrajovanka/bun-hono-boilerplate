import { Hono } from 'hono';
import NotFoundError from '@/exceptions/NotFoundError';
import { setupMiddlewares } from '@/middlewares/setup';
import routes from '@/routes';
import { clientErrorResponse, errorHandler } from '@/utils/helpers/response';

const app = new Hono();

setupMiddlewares(app);

// ROUTES
app.route('/', routes);

// ERROR HANDLER
app.notFound((c) => {
	return c.json(clientErrorResponse(new NotFoundError('Page not found')), 404);
});
app.onError(errorHandler);

export default {
	port: Number(process.env.PORT) || 5000,
	fetch: app.fetch,
};
