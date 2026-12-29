import { Hono } from 'hono';
import v1Routes from './v1';

const apiApp = new Hono().basePath('/api');

apiApp.route('/v1', v1Routes);

export default apiApp;
