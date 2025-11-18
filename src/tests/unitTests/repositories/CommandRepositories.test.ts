import { BatchPrismaRepository } from "../../../InfrastructureLayer/repositories/prisma/BatchPrismaRepository";
import { CategoryPrismaRepository } from "../../../InfrastructureLayer/repositories/prisma/CategoryPrismaRepository";
import { ImageRequestPrismaRepository } from "../../../InfrastructureLayer/repositories/prisma/ImageRequestPrismaRepository";
import { UserPrismaRepository } from "../../../InfrastructureLayer/repositories/prisma/UserPrismaRepository";
import { prisma } from "../../../InfrastructureLayer/adapters/PrismaClient";

jest.mock("../../../InfrastructureLayer/adapters/PrismaClient", () => ({
    prisma: {
        users: {
            create: jest.fn(),
            findUnique: jest.fn(),
        },
        categories: {
            create: jest.fn(),
            findUnique: jest.fn(),
            findMany: jest.fn(),
        },
        batches: {
            create: jest.fn(),
            findUnique: jest.fn(),
            findMany: jest.fn(),
        },
        image_requests: {
            create: jest.fn(),
            findUnique: jest.fn(),
            findMany: jest.fn(),
        },
    },
}));

describe("CQRS Command Repositories (Write Side - MySQL/Prisma)", () => {

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe("UserPrismaRepository - Commands", () => {
        let userRepo: UserPrismaRepository;

        beforeEach(() => {
            userRepo = new UserPrismaRepository();
        });

        it("should create a new user (COMMAND)", async () => {
            const mockUser = {
                id: "user-123",
                username: "testuser",
                email: "test@example.com",
                password: "hashed_password",
                created_at: new Date(),
            };

            (prisma.users.create as jest.Mock).mockResolvedValue(mockUser);

            const result = await userRepo.create({
                username: "testuser",
                email: "test@example.com",
                password: "hashed_password",
            });

            expect(prisma.users.create).toHaveBeenCalledWith({
                data: {
                    username: "testuser",
                    email: "test@example.com",
                    password: "hashed_password",
                },
            });

            expect(result).toEqual({
                id: "user-123",
                username: "testuser",
                email: "test@example.com",
                password: "hashed_password",
                createdAt: mockUser.created_at,
            });
        });

        it("should handle create user errors", async () => {
            (prisma.users.create as jest.Mock).mockRejectedValue(
                new Error("Database connection failed")
            );

            await expect(
                userRepo.create({
                    username: "testuser",
                    email: "test@example.com",
                    password: "hashed_password",
                })
            ).rejects.toThrow("Database connection failed");
        });
    });

    describe("CategoryPrismaRepository - Commands", () => {
        let categoryRepo: CategoryPrismaRepository;

        beforeEach(() => {
            categoryRepo = new CategoryPrismaRepository();
        });

        it("should create a new category (COMMAND)", async () => {
            const mockCategory = {
                id: "cat-123",
                user_id: "user-123",
                name: "Travel Photos",
            };

            (prisma.categories.create as jest.Mock).mockResolvedValue(mockCategory);

            const result = await categoryRepo.create({
                userId: "user-123",
                name: "Travel Photos",
            });

            expect(prisma.categories.create).toHaveBeenCalledWith({
                data: {
                    user_id: "user-123",
                    name: "Travel Photos",
                },
            });

            expect(result).toEqual({
                id: "cat-123",
                userId: "user-123",
                name: "Travel Photos",
            });
        });
    });

    describe("BatchPrismaRepository - Commands", () => {
        let batchRepo: BatchPrismaRepository;

        beforeEach(() => {
            batchRepo = new BatchPrismaRepository();
        });

        it("should create a new batch (COMMAND)", async () => {
            const mockBatch = {
                id: "batch-123",
                categorie_id: "cat-123",
                created_at: new Date(),
                operation: "detect_objects",
            };

            (prisma.batches.create as jest.Mock).mockResolvedValue(mockBatch);

            const result = await batchRepo.create({
                categoryId: "cat-123",
                createdAt: new Date(),
                operation: "detect_objects",
            });

            expect(prisma.batches.create).toHaveBeenCalledWith({
                data: {
                    categorie_id: "cat-123",
                    created_at: expect.any(Date),
                    operation: "detect_objects",
                },
            });

            expect(result.categoryId).toBe("cat-123");
            expect(result.operation).toBe("detect_objects");
        });
    });

    describe("ImageRequestPrismaRepository - Commands", () => {
        let imageRequestRepo: ImageRequestPrismaRepository;

        beforeEach(() => {
            imageRequestRepo = new ImageRequestPrismaRepository();
        });

        it("should create a new image request (COMMAND)", async () => {
            const mockImageRequest = {
                id: "img-req-123",
                user_id: "user-123",
                batche_id: "batch-123",
                signed_url: "https://images.unsplash.com/photo-1517423440428-a5a00ad493e8",
                processing_metadata: JSON.stringify({ format: "jpg" }),
                timestamp: new Date(),
            };

            (prisma.image_requests.create as jest.Mock).mockResolvedValue(mockImageRequest);

            const result = await imageRequestRepo.create({
                userId: "user-123",
                batchId: "batch-123",
                signedUrl: "https://images.unsplash.com/photo-1517423440428-a5a00ad493e8",
                processingMetadata: JSON.stringify({ format: "jpg" }),
                timestamp: new Date(),
            });

            expect(prisma.image_requests.create).toHaveBeenCalled();
            expect(result.userId).toBe("user-123");
            expect(result.signedUrl).toBe("https://images.unsplash.com/photo-1517423440428-a5a00ad493e8");
        });
    });
});