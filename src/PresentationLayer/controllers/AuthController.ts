import type { Request, Response } from "express";
import { asyncHandler } from "../../ApplicationLayer/shared/AsyncHandler.js";
import type { RegisterUserRequest } from "../../DomainLayer/dtos/AuthDTOs.js";
import type { IAuthController } from "../../DomainLayer/interfaces/IAuthController.js";
import type { IAuthService } from "../../DomainLayer/interfaces/IAuthService.js";
import type { UserEntity } from "../../DomainLayer/models/UserEntity.js";

export class AuthController implements IAuthController {
    constructor(private readonly authService: IAuthService) { }

    register = asyncHandler(async (req: Request, res: Response) => {
        const body = req.body as RegisterUserRequest;

        if (!body.username || !body.email || !body.password) {
            return res.status(400).json({
                success: false,
                message: "username, email and password are required",
            });
        }

        try {
            const result = await this.authService.register(body);

            return res.status(201).json({
                success: true,
                data: result,
            });
        } catch (error) {

            if (error instanceof Error) {
                if (error.message === "Email is already in use") {
                    return res.status(409).json({
                        success: false,
                        message: error.message,
                        code: "EMAIL_IN_USE",
                    });
                }

                if (error.message === "Username is already in use") {
                    return res.status(409).json({
                        success: false,
                        message: error.message,
                        code: "USERNAME_IN_USE",
                    });
                }
            }

            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    });

    login = asyncHandler(async (req: Request, res: Response) => {
        const user = req.user as UserEntity | undefined;

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
                code: "INVALID_CREDENTIALS",
            });
        }

        try {
            const result = await this.authService.login(user);

            return res.status(200).json({
                success: true,
                data: result,
            });
        } catch (error) {
            console.error("Error in AuthController.login", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    });
}
