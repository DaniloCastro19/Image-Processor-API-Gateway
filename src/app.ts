import express from 'express';
import { DependenciesContainer } from './ApplicationLayer/shared/DependencyInjection';
import { createImageRouter } from './PresentationLayer/routes/ImageRouter';
import { Request, Response } from "express";
const app = express();
const dependenciesContainer = new DependenciesContainer();

// Middlewares
app.use(express.json())

// Routes
app.get("/", (req: Request, res: Response) => {
    res.send("API Healthy");
});
app.use('/images', createImageRouter(dependenciesContainer.getImageService()));

export default app;
