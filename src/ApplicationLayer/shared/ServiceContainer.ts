import type { IBatchRepository } from "../../DomainLayer/interfaces/IBatchRepository.js";
import type { ICategoryRepository } from "../../DomainLayer/interfaces/ICategoryRepository.js";
import type { IImageRequestRepository } from "../../DomainLayer/interfaces/IImageRequestRepository.js";
import type { IUserRepository } from "../../DomainLayer/interfaces/IUserRepository.js";

import { prisma } from "../../InfrastructureLayer/adapters/PrismaClient.js";
import { BatchPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/BatchPrismaRepository.js";
import { CategoryPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/CategoryPrismaRepository.js";
import { ImageRequestPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/ImageRequestPrismaRepository.js";
import { UserPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/UserPrismaRepository.js";

import type { IAuthService } from "../../DomainLayer/interfaces/IAuthService.js";
import { connectMongo } from "../../InfrastructureLayer/adapters/MongoConnection.js";
import { BatchMongoRepository } from "../../InfrastructureLayer/repositories/mongo/BatchMongoRepository.js";
import { CategoryMongoRepository } from "../../InfrastructureLayer/repositories/mongo/CategoryMongoRepository.js";
import { ImageRequestMongoRepository } from "../../InfrastructureLayer/repositories/mongo/ImageRequestMongoRepository.js";
import { UserMongoRepository } from "../../InfrastructureLayer/repositories/mongo/UserMongoRepository.js";
import { AuthService } from "../services/AuthService.js";


import { envs } from "../config/environments.js";
import { ImageService } from "../services/ImageService.js";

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
