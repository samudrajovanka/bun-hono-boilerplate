import { Hono } from 'hono';
import { projectController } from '@/framework/containers/project';

const projectRoute = new Hono();

projectRoute.get('/', ...projectController.getProjects());
projectRoute.post('/', ...projectController.createProject());

export default projectRoute;
