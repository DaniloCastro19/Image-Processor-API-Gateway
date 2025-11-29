import type { NextFunction, Request, Response } from "express";
import { envs } from "../../ApplicationLayer/config/environments.js";
import { JwtAdapter, JwtPayload } from "../../InfrastructureLayer/adapters/JwtAdapter.js";

export interface AuthenticatedRequest extends Request {
    user: JwtPayload;
}

export function authGuard(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Missing or invalid Authorization header",
        });
    }

    const token = authHeader.substring("Bearer ".length).trim();

    try {
        const payload = JwtAdapter.verify<JwtPayload>(token, envs.JWT_SECRET);

        (req as AuthenticatedRequest).user = payload;

        return next();
    } catch {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
    }
}
