import express from 'express';
import { ServiceContainer } from './ApplicationLayer/shared/ServiceContainer';
import { createImageRouter } from './PresentationLayer/routes/ImageRouter';
import { Request, Response } from "express";

export async function bootstrap() {
    await ServiceContainer.inittialize(); //fix misspelling
    
    const app = express();

    // Middlewares
    app.use(express.json())

    // Routes
    app.get("/", (req: Request, res: Response) => {
        res.send("API Healthy");
    });
    app.use('/images', createImageRouter(ServiceContainer.getImageService()));

    return app;
}
