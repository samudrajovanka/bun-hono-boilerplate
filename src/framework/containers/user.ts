import { db } from '@/config/db';
import ProjectClientImpl from '@/modules/project/client.impl';
import UserController from '@/modules/user/controller';
import UserRepository from '@/modules/user/repository';
import UserService from '@/modules/user/service';
import { projectService } from './project';

const userRepository = new UserRepository(db);

const projectClient = new ProjectClientImpl(projectService);

const userService = new UserService(userRepository, projectClient);
const userController = new UserController(userService);

export { userController };
