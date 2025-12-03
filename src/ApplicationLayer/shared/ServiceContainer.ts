import type { IBatchWriteRepository } from "../interfaces/repositories/write/IBatchWriteRepository";
import type { IProjectWriteRepository } from "../interfaces/repositories/write/IProjectWriteRepository";
import type { IImageRequestWriteRepository } from "../interfaces/repositories/write/IImageRequestWriteRepository";
import type { IUserWriteRepository } from "../interfaces/repositories/write/IUserWriteRepository";

import { prisma } from "../../InfrastructureLayer/adapters/PrismaClient";
import { BatchPrismaWriteRepository } from "../../InfrastructureLayer/repositories/prisma/BatchWritePrismaRepository";
import { ProjectWritePrismaRepository } from "../../InfrastructureLayer/repositories/prisma/ProjectWritePrismaRepository";
import { ImageRequestWritePrismaRepository } from "../../InfrastructureLayer/repositories/prisma/ImageRequestWritePrismaRepository";
import { UserWritePrismaRepository } from "../../InfrastructureLayer/repositories/prisma/UserWritePrismaRepository";

import { BatchReadMongoRepository } from "../../InfrastructureLayer/repositories/mongo/BatchReadMongoRepository";
import { ProjectReadMongoRepository } from "../../InfrastructureLayer/repositories/mongo/ProjectReadMongoRepository";
import { ImageRequestReadMongoRepository } from "../../InfrastructureLayer/repositories/mongo/ImageRequestReadMongoRepository";
import { UserReadMongoRepository } from "../../InfrastructureLayer/repositories/mongo/UserReadMongoRepository";
import { connectMongo } from "../../InfrastructureLayer/adapters/MongoConnection";

import { CommandBus } from "../../ApplicationLayer/cqrs/bus/CommandBus";
import { QueryBus } from "../../ApplicationLayer/cqrs/bus/QueryBus";

// Imports de Clases de Comandos/Consultas (Mensajes)
import { CreateProjectCommand } from "../../ApplicationLayer/cqrs/commands/projects/CreateProjectCommand";
import { UpdateProjectNameCommand } from "../../ApplicationLayer/cqrs/commands/projects/UpdateProjectNameCommand";
import { DeleteProjectCommand } from "../../ApplicationLayer/cqrs/commands/projects/DeleteProjectCommand";
import { CreateBatchCommand } from "../../ApplicationLayer/cqrs/commands/batches/CreateBatchCommand";
import { DeleteBatchCommand } from "../../ApplicationLayer/cqrs/commands/batches/DeleteBatchCommand";
import { CreateImageRequestCommand } from "../../ApplicationLayer/cqrs/commands/imageRequests/CreateImageRequestCommand";
import { CreateUserCommand } from "../../ApplicationLayer/cqrs/commands/users/CreateUserCommand";

import { GetProjectByIdQuery } from "../../ApplicationLayer/cqrs/queries/projects/GetProjectByIdQuery";
import { GetProjectsByUserQuery } from "../../ApplicationLayer/cqrs/queries/projects/GetProjectsByUserQuery";
import { GetBatchByIdQuery } from "../../ApplicationLayer/cqrs/queries/batches/GetBatchByIdQuery";
import { GetBatchesByProjectQuery } from "../../ApplicationLayer/cqrs/queries/batches/GetBatchesByProjectQuery";
import { GetImageRequestByIdQuery } from "../../ApplicationLayer/cqrs/queries/imageRequests/GetImageRequestByIdQuery";
import { GetImageRequestsByBatchQuery } from "../../ApplicationLayer/cqrs/queries/imageRequests/GetImageRequestsByBatchQuery";
import { GetImageRequestsByUserQuery } from "../../ApplicationLayer/cqrs/queries/imageRequests/GetImageRequestsByUserQuery";
import { GetUserByIdQuery } from "../../ApplicationLayer/cqrs/queries/users/GetUserByIdQuery";
import { GetUserByEmailQuery } from "../../ApplicationLayer/cqrs/queries/users/GetUserByEmailQuery";


// Commands & Handlers
import { CreateProjectCommandHandler } from "../../ApplicationLayer/cqrs/commands/projects/handlers/CreateProjectCommandHandler";
import { UpdateProjectNameCommandHandler } from "../../ApplicationLayer/cqrs/commands/projects/handlers/UpdateProjectNameCommandHandler";
import { DeleteProjectCommandHandler } from "../../ApplicationLayer/cqrs/commands/projects/handlers/DeleteProjectCommandHandler";
import { CreateBatchCommandHandler } from "../../ApplicationLayer/cqrs/commands/batches/handlers/CreateBatchCommandHandler";
import { DeleteBatchCommandHandler } from "../../ApplicationLayer/cqrs/commands/batches/handlers/DeleteBatchCommandHandler";
import { CreateImageRequestCommandHandler } from "../../ApplicationLayer/cqrs/commands/imageRequests/handlers/CreateImageRequestCommandHandler";
import { CreateUserCommandHandler } from "../../ApplicationLayer/cqrs/commands/users/handlers/CreateUserCommandHandler";

// Queries & Handlers
import { GetProjectByIdQueryHandler } from "../../ApplicationLayer/cqrs/queries/projects/handlers/GetProjectByIdQueryHandler";
import { GetProjectsByUserQueryHandler } from "../../ApplicationLayer/cqrs/queries/projects/handlers/GetProjectsByUserQueryHandler";
import { GetBatchByIdQueryHandler } from "../../ApplicationLayer/cqrs/queries/batches/handlers/GetBatchByIdQueryHandler";
import { GetBatchesByProjectQueryHandler } from "../../ApplicationLayer/cqrs/queries/batches/handlers/GetBatchesByProjectQueryHandler";
import { GetImageRequestByIdQueryHandler } from "../../ApplicationLayer/cqrs/queries/imageRequests/handlers/GetImageRequestByIdQueryHandler";
import { GetImageRequestsByBatchQueryHandler } from "../../ApplicationLayer/cqrs/queries/imageRequests/handlers/GetImageRequestsByBatchQueryHandler";
import { GetImageRequestsByUserQueryHandler } from "../../ApplicationLayer/cqrs/queries/imageRequests/handlers/GetImageRequestsByUserQueryHandler";
import { GetUserByIdQueryHandler } from "../../ApplicationLayer/cqrs/queries/users/handlers/GetUserByIdQueryHandler";
import { GetUserByEmailQueryHandler } from "../../ApplicationLayer/cqrs/queries/users/handlers/GetUserByEmailQueryHandler";

import { envs } from "../config/environments";
import { ImageService } from "../services/ImageService";

export class ServiceContainer {
    // CQRS buses
    private static commandBus: CommandBus;
    private static queryBus: QueryBus;

    // Write Repositories (Prisma)
    private static projectWriteRepo: IProjectWriteRepository | null = null;
    private static batchWriteRepo: IBatchWriteRepository | null = null;
    private static imageReqWriteRepo: IImageRequestWriteRepository | null = null;
    private static userWriteRepo: IUserWriteRepository | null = null;

    // Read Repositories (Mongo)
    private static projectReadRepo: ProjectReadMongoRepository | null = null;
    private static batchReadRepo: BatchReadMongoRepository | null = null;
    private static imageReqReadRepo: ImageRequestReadMongoRepository | null = null;
    private static userReadRepo: UserReadMongoRepository | null = null;

    private static imageService: ImageService | null = null 


    public static async initialize(): Promise<void> {
        await prisma.$connect();

        // Initialize write repos
        this.projectWriteRepo = new ProjectWritePrismaRepository();
        this.batchWriteRepo = new BatchPrismaWriteRepository();
        this.imageReqWriteRepo = new ImageRequestWritePrismaRepository();
        this.userWriteRepo = new UserWritePrismaRepository();

        // Connect Mongo & initialize read repos
        await connectMongo(envs.MONGO_URL);
        this.projectReadRepo = new ProjectReadMongoRepository();
        this.batchReadRepo = new BatchReadMongoRepository();
        this.imageReqReadRepo = new ImageRequestReadMongoRepository();
        this.userReadRepo = new UserReadMongoRepository();

        this.imageService = new ImageService();
        await this.imageService.init();


        // Initialize buses
        this.commandBus = new CommandBus();
        this.queryBus = new QueryBus();

        // Register commands
        this.commandBus.register(
            CreateProjectCommand.name,
            new CreateProjectCommandHandler(this.projectWriteRepo)
        );
        this.commandBus.register(
            UpdateProjectNameCommand.name,
            new UpdateProjectNameCommandHandler(this.projectWriteRepo)
        );
        this.commandBus.register(
            DeleteProjectCommand.name,
            new DeleteProjectCommandHandler(this.projectWriteRepo)
        );
        this.commandBus.register(
            CreateBatchCommand.name,
            new CreateBatchCommandHandler(this.batchWriteRepo)
        );
        this.commandBus.register(
            DeleteBatchCommand.name,
            new DeleteBatchCommandHandler(this.batchWriteRepo)
        );
        this.commandBus.register(
            CreateImageRequestCommand.name,
            new CreateImageRequestCommandHandler(this.imageReqWriteRepo)
        );
        this.commandBus.register(
            CreateUserCommand.name,
            new CreateUserCommandHandler(this.userWriteRepo)
        );

        // Register queries
        this.queryBus.register(
            GetProjectByIdQuery.name,
            new GetProjectByIdQueryHandler(this.projectReadRepo)
        );
        this.queryBus.register(
            GetProjectsByUserQuery.name,
            new GetProjectsByUserQueryHandler(this.projectReadRepo)
        );
        this.queryBus.register(
            GetBatchByIdQuery.name,
            new GetBatchByIdQueryHandler(this.batchReadRepo)
        );
        this.queryBus.register(
            GetBatchesByProjectQuery.name,
            new GetBatchesByProjectQueryHandler(this.batchReadRepo)
        );
        this.queryBus.register(
            GetImageRequestByIdQuery.name,
            new GetImageRequestByIdQueryHandler(this.imageReqReadRepo)
        );
        this.queryBus.register(
            GetImageRequestsByBatchQuery.name,
            new GetImageRequestsByBatchQueryHandler(this.imageReqReadRepo)
        );
        this.queryBus.register(
            GetImageRequestsByUserQuery.name,
            new GetImageRequestsByUserQueryHandler(this.imageReqReadRepo)
        );
        this.queryBus.register(
            GetUserByIdQuery.name,
            new GetUserByIdQueryHandler(this.userReadRepo)
        );
        this.queryBus.register(
            GetUserByEmailQuery.name,
            new GetUserByEmailQueryHandler(this.userReadRepo)
        );
    }

    public static getCommandBus(): CommandBus {
        if (!this.commandBus) throw new Error("Service container not initialized");
        return this.commandBus;
    }

    public static getQueryBus(): QueryBus {
        if (!this.queryBus) throw new Error("Service container not initialized");
        return this.queryBus;
    }

    // Write repositories
    public static getProjectWriteRepo(): IProjectWriteRepository {
        if (!this.projectWriteRepo) throw new Error("Service container not initialized");
        return this.projectWriteRepo;
    }
    public static getBatchWriteRepo(): IBatchWriteRepository {
        if (!this.batchWriteRepo) throw new Error("Service container not initialized");
        return this.batchWriteRepo;
    }
    public static getImageReqWriteRepo(): IImageRequestWriteRepository {
        if (!this.imageReqWriteRepo) throw new Error("Service container not initialized");
        return this.imageReqWriteRepo;
    }
    public static getUserWriteRepo(): IUserWriteRepository {
        if (!this.userWriteRepo) throw new Error("Service container not initialized");
        return this.userWriteRepo;
    }

    // Read repositories
    public static getProjectReadRepo(): ProjectReadMongoRepository {
        if (!this.projectReadRepo) throw new Error("Service container not initialized");
        return this.projectReadRepo;
    }
    public static getBatchReadRepo(): BatchReadMongoRepository {
        if (!this.batchReadRepo) throw new Error("Service container not initialized");
        return this.batchReadRepo;
    }
    public static getImageReqReadRepo(): ImageRequestReadMongoRepository {
        if (!this.imageReqReadRepo) throw new Error("Service container not initialized");
        return this.imageReqReadRepo;
    }
    public static getUserReadRepo(): UserReadMongoRepository {
        if (!this.userReadRepo) throw new Error("Service container not initialized");
        return this.userReadRepo;
    }
    public static getImageService(): ImageService {
        if (!this.imageService) throw new Error ("Service container not intialized");
        return this.imageService;
    }
}