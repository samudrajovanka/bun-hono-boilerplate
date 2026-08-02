import { db } from '@/config/db';
import ProjectController from '@/modules/project/controller';
import ProjectRepository from '@/modules/project/repository';
import ProjectService from '@/modules/project/service';

const projectRepository = new ProjectRepository(db);
const projectService = new ProjectService(projectRepository);
const projectController = new ProjectController(projectService);

export { projectController, projectService };
