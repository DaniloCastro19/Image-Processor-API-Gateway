import express from 'express';
import { ServiceContainer } from './ApplicationLayer/shared/ServiceContainer';
import { createImageRouter } from './PresentationLayer/routes/ImageRouter';
import { Request, Response } from "express";
import swaggerUi, { Options } from 'express-jsdoc-swagger';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { envs } from './ApplicationLayer/config/environments';
import cors from 'cors';
import { buildCorsOptions } from './PresentationLayer/middleware/corsPolicy';
import { requestLogger } from './PresentationLayer/middleware/requestLogger';
import { createRateLimit, createConcurrencyLimit } from './PresentationLayer/middleware/rateLimit';

export async function bootstrap() {
    await ServiceContainer.inittialize();
    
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

    app.use(express.json());
    app.use(requestLogger);
    app.use(cors(buildCorsOptions()));
    app.use(createConcurrencyLimit(Number(process.env.MAX_CONCURRENT_REQUESTS ?? 50)));
    app.use(createRateLimit(Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000), Number(process.env.RATE_LIMIT_MAX ?? 100)));

    // Routes
    app.get("/", (req: Request, res: Response) => {
        res.send("API Healthy");
    });
    app.use('/images', createImageRouter(ServiceContainer.getImageService()));

    return app;
}
