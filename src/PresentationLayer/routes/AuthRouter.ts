import { Router } from "express";
import type { PassportStatic } from "passport";
import type { IAuthService } from "../../DomainLayer/interfaces/IAuthService.js";
import { AuthController } from "../controllers/AuthController.js";

export function createAuthRouter(
    authService: IAuthService,
    passport: PassportStatic,
): Router {
    const router = Router();
    const controller = new AuthController(authService);

    /**
     * POST /auth/register
     * @summary Register a new user
     * @tags Auth
     * @param {RegisterUserRequest} request.body.required
     */
    router.post("/register", controller.register);

    /**
     * POST /auth/login
     * @summary Login with email/username and password
     * @tags Auth
     * @param {LoginUserRequest} request.body.required
     */
    router.post(
        "/login",
        passport.authenticate("local", { session: false }),
        controller.login,
    );

    return router;
}
