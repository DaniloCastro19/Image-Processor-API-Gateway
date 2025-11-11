import express from 'express';
import { ServiceContainer } from './ApplicationLayer/shared/ServiceContainer';
import { createImageRouter } from './PresentationLayer/routes/ImageRouter';
import { Request, Response } from "express";
import swaggerUi, { Options } from 'express-jsdoc-swagger';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { envs } from './ApplicationLayer/config/environments';
export const app = express();
import cors from 'cors';

export async function bootstrap() {
    await ServiceContainer.initialize();
    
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
        // eslint-disable-next-line no-restricted-globals
        baseDir: __dirname,
        filesPattern: './**/*.ts'
    };

    swaggerUi(app)(options);

    // Middlewares
    app.use(express.json())
    app.use(cors({
        origin: '*'
    }));

    // Routes
    app.get("/", (req: Request, res: Response) => {
        res.send("API Healthy");
    });
    app.use('/images', createImageRouter(ServiceContainer.getImageService()));

    return app;
}
