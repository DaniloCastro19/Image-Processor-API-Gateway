import type { IBatchRepository } from "../../DomainLayer/interfaces/IBatchRepository";
import type { ICategoryRepository } from "../../DomainLayer/interfaces/ICategoryRepository";
import type { IImageRequestRepository } from "../../DomainLayer/interfaces/IImageRequestRepository";
import type { IUserRepository } from "../../DomainLayer/interfaces/IUserRepository";

import { prisma } from "../../InfrastructureLayer/adapters/PrismaClient";
import { BatchPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/BatchPrismaRepository";
import { CategoryPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/CategoryPrismaRepository";
import { ImageRequestPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/ImageRequestPrismaRepository";
import { UserPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/UserPrismaRepository";

import type { IAuthService } from "../../DomainLayer/interfaces/IAuthService";
import { connectMongo } from "../../InfrastructureLayer/adapters/MongoConnection";
import { BatchMongoRepository } from "../../InfrastructureLayer/repositories/mongo/BatchMongoRepository";
import { CategoryMongoRepository } from "../../InfrastructureLayer/repositories/mongo/CategoryMongoRepository";
import { ImageRequestMongoRepository } from "../../InfrastructureLayer/repositories/mongo/ImageRequestMongoRepository";
import { UserMongoRepository } from "../../InfrastructureLayer/repositories/mongo/UserMongoRepository";
import { AuthService } from "../services/AuthService";


import { envs } from "../config/environments";
import { ImageService } from "../services/ImageService";

export class ServiceContainer {

    // write side (MySQL / Prisma)
    private static categoryWriteRepo: ICategoryRepository | null = null;
    private static batchWriteRepo: IBatchRepository | null = null;
    private static imageReqWriteRepo: IImageRequestRepository | null = null;
    private static userWriteRepo: IUserRepository | null = null;

    // read side (Mongo)
    private static categoryReadRepo: ICategoryRepository | null = null;
    private static batchReadRepo: IBatchRepository | null = null;
    private static imageReqReadRepo: IImageRequestRepository | null = null;
    private static userReadRepo: IUserRepository | null = null;

    private static imageService: ImageService | null = null;

    private static authService: IAuthService | null = null;


    public static async initialize(): Promise<void> {
        await prisma.$connect();
        this.categoryWriteRepo = new CategoryPrismaRepository();
        this.batchWriteRepo = new BatchPrismaRepository();
        this.imageReqWriteRepo = new ImageRequestPrismaRepository();
        this.userWriteRepo = new UserPrismaRepository();

        await connectMongo(envs.MONGO_URL);
        this.categoryReadRepo = new CategoryMongoRepository();
        this.batchReadRepo = new BatchMongoRepository();
        this.imageReqReadRepo = new ImageRequestMongoRepository();
        this.userReadRepo = new UserMongoRepository();

        this.imageService = new ImageService();
        await this.imageService.init();

        this.imageService = new ImageService();
        this.authService = new AuthService(this.getUserCommandRepo());

    }

    // COMMAND REPOS (MySQL)
    public static getCategoryCommandRepo(): ICategoryRepository {
        if (!this.categoryWriteRepo) throw new Error("Service container not initialized");
        return this.categoryWriteRepo;
    }
    public static getBatchCommandRepo(): IBatchRepository {
        if (!this.batchWriteRepo) throw new Error("Service container not initialized");
        return this.batchWriteRepo;
    }
    public static getImageRequestCommandRepo(): IImageRequestRepository {
        if (!this.imageReqWriteRepo) throw new Error("Service container not initialized");
        return this.imageReqWriteRepo;
    }
    public static getUserCommandRepo(): IUserRepository {
        if (!this.userWriteRepo) throw new Error("Service container not initialized");
        return this.userWriteRepo;
    }

    // QUERY REPOS (Mongo)
    public static getCategoryQueryRepo(): ICategoryRepository {
        if (!this.categoryReadRepo) throw new Error("Service container not initialized");
        return this.categoryReadRepo;
    }
    public static getBatchQueryRepo(): IBatchRepository {
        if (!this.batchReadRepo) throw new Error("Service container not initialized");
        return this.batchReadRepo;
    }
    public static getImageRequestQueryRepo(): IImageRequestRepository {
        if (!this.imageReqReadRepo) throw new Error("Service container not initialized");
        return this.imageReqReadRepo;
    }
    public static getUserQueryRepo(): IUserRepository {
        if (!this.userReadRepo) throw new Error("Service container not initialized");
        return this.userReadRepo;
    }

    public static getImageService(): ImageService {
        if (!this.imageService) throw new Error("Service container not initialized");
        return this.imageService;
    }
    public static getAuthService(): IAuthService {
        if (!this.authService) throw new Error("Service container not initialized");
        return this.authService;
    }

}
