import express from 'express';
import routes from '../routes.js';
import { errorHandler } from '../middlewares/error-handler.js';

const server = express();

server.use(express.json());
server.use('/', routes);
server.use(errorHandler);

export default server;
