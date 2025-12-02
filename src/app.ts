import cors from 'cors';
import express, { Request, Response } from 'express';
import swaggerUi, { Options } from 'express-jsdoc-swagger';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { envs } from './ApplicationLayer/config/environments.js';
import { ServiceContainer } from './ApplicationLayer/shared/ServiceContainer.js';
import { createImageRouter } from './PresentationLayer/routes/ImageRouter.js';

import passport from "passport";
import { configurePassport } from "./InfrastructureLayer/adapters/PassportConfig.js";
import { createAuthRouter } from "./PresentationLayer/routes/AuthRouter.js";
import { logger } from "./InfrastructureLayer/logging/logger.js";


export async function bootstrap() {
    await ServiceContainer.initialize();

    configurePassport(ServiceContainer.getUserCommandRepo(), passport);

    const app = express();
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);

    // Swagger config
    const options: Options = {
        info: {
            version: '1.0.0',
            title: 'PixPro API Gateway',
            description: 'Images, Users & Categories Management supported by AI Processor Microservice.',
            license: {
                name: 'MIT',
            },
        },
        servers: [
            {
                url: `http://localhost:${envs.API_PORT}`,
                description: 'Development server'
            }
        ],
        apiDocsPath: './PresentationLayer/routes',

        baseDir: __dirname,
        filesPattern: './**/*.ts'
    };

    swaggerUi(app)(options);

    // Middlewares
    app.use(express.json());
    app.use(cors({ origin: '*' }));
    app.use(passport.initialize());

    app.use((req, res, next) => {
        logger.http(`${req.method} ${req.url}`);
        next();
    });

    app.get("/", (req: Request, res: Response) => {
        res.send("API Healthy");
    });

    app.use('/auth', createAuthRouter(ServiceContainer.getAuthService(), passport));

    app.use('/images', createImageRouter(ServiceContainer.getImageService()));

    return app;
}
