import type { IBatchRepository } from "../../DomainLayer/interfaces/IBatchRepository";
import type { ICategoryRepository } from "../../DomainLayer/interfaces/ICategoryRepository";
import type { IImageRequestRepository } from "../../DomainLayer/interfaces/IImageRequestRepository";
import type { IUserRepository } from "../../DomainLayer/interfaces/IUserRepository";
import { BatchMongoRepository } from "../../InfrastructureLayer/repositories/mongo/BatchMongoRepository";
import { CategoryMongoRepository } from "../../InfrastructureLayer/repositories/mongo/CategoryMongoRepository";
import { ImageRequestMongoRepository } from "../../InfrastructureLayer/repositories/mongo/ImageRequestMongoRepository";
import { connectMongo } from "../../InfrastructureLayer/repositories/mongo/MongoConnection";
import { UserMongoRepository } from "../../InfrastructureLayer/repositories/mongo/UserMongoRepository";
import { BatchPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/BatchPrismaRepository";
import { CategoryPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/CategoryPrismaRepository";
import { ImageRequestPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/ImageRequestPrismaRepository";
import { prisma } from "../../InfrastructureLayer/repositories/prisma/PrismaClient";
import { UserPrismaRepository } from "../../InfrastructureLayer/repositories/prisma/UserPrismaRepository";
import { ENV } from "../config/environments";
import { ImageService } from "../services/ImageService";

export class ServiceContainer {

    // Services
    private static imageService: ImageService;

    private static categoryRepo: ICategoryRepository | null = null;
    private static batchRepo: IBatchRepository | null = null;
    private static imageReqRepo: IImageRequestRepository | null = null;
    private static userRepo: IUserRepository | null = null;


    public static async initialize(): Promise<void> {
        if (ENV.DB_KIND === "mysql") {
            await prisma.$connect();
            this.categoryRepo = new CategoryPrismaRepository();
            this.batchRepo = new BatchPrismaRepository();
            this.imageReqRepo = new ImageRequestPrismaRepository();
            this.userRepo = new UserPrismaRepository();
        } else {
            await connectMongo(ENV.MONGO_URL);
            this.categoryRepo = new CategoryMongoRepository();
            this.batchRepo = new BatchMongoRepository();
            this.imageReqRepo = new ImageRequestMongoRepository();
            this.userRepo = new UserMongoRepository();
        }

        this.imageService = new ImageService();
        await this.imageService.init();
    }

    // Services Getter
    public static getImageService(): ImageService {
        if (!this.imageService) throw new Error("Service container not initialized");
        return this.imageService;
    }

    public static getCategoryRepository(): ICategoryRepository {
        if (!this.categoryRepo) throw new Error("Service container not initialized");
        return this.categoryRepo;
    }
    public static getBatchRepository(): IBatchRepository {
        if (!this.batchRepo) throw new Error("Service container not initialized");
        return this.batchRepo;
    }
    public static getImageRequestRepository(): IImageRequestRepository {
        if (!this.imageReqRepo) throw new Error("Service container not initialized");
        return this.imageReqRepo;
    }

    // getter
    public static getUserRepository(): IUserRepository {
        if (!this.userRepo) throw new Error("Service container not initialized");
        return this.userRepo;
    }
}