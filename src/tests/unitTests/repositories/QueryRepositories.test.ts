import { BatchMongoRepository } from "../../../InfrastructureLayer/repositories/mongo/BatchMongoRepository";
import { CategoryMongoRepository } from "../../../InfrastructureLayer/repositories/mongo/CategoryMongoRepository";
import { ImageRequestMongoRepository } from "../../../InfrastructureLayer/repositories/mongo/ImageRequestMongoRepository";
import { UserMongoRepository } from "../../../InfrastructureLayer/repositories/mongo/UserMongoRepository";
import { BatchModel } from "../../../InfrastructureLayer/schemas/Batch";
import { CategoryModel } from "../../../InfrastructureLayer/schemas/Category";
import { ImageRequestModel } from "../../../InfrastructureLayer/schemas/ImageRequest";
import { UserModel } from "../../../InfrastructureLayer/schemas/User";

jest.mock("../../../InfrastructureLayer/schemas/Batch");
jest.mock("../../../InfrastructureLayer/schemas/Category");
jest.mock("../../../InfrastructureLayer/schemas/ImageRequest");
jest.mock("../../../InfrastructureLayer/schemas/User");

describe("CQRS Query Repositories (Read Side - MongoDB)", () => {

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe("UserMongoRepository - Queries", () => {
        let userRepo: UserMongoRepository;

        beforeEach(() => {
            userRepo = new UserMongoRepository();
        });

        it("should find user by id (QUERY)", async () => {
            const mockUser = {
                id: "user-123",
                username: "testuser",
                email: "test@example.com",
                password: "hashed_password",
                createdAt: new Date(),
                __deleted: false,
            };

            (UserModel.findOne as jest.Mock).mockReturnValue({
                lean: jest.fn().mockResolvedValue(mockUser),
            });

            const result = await userRepo.findById("user-123");

            expect(UserModel.findOne).toHaveBeenCalledWith({
                id: "user-123",
                __deleted: { $ne: true },
            });

            expect(result).toEqual({
                id: "user-123",
                username: "testuser",
                email: "test@example.com",
                password: "hashed_password",
                createdAt: mockUser.createdAt,
            });
        });

        it("should return null if user not found (QUERY)", async () => {
            (UserModel.findOne as jest.Mock).mockReturnValue({
                lean: jest.fn().mockResolvedValue(null),
            });

            const result = await userRepo.findById("non-existent");

            expect(result).toBeNull();
        });

        it("should find user by email (QUERY)", async () => {
            const mockUser = {
                id: "user-123",
                username: "testuser",
                email: "test@example.com",
                password: "hashed_password",
                createdAt: new Date(),
                __deleted: false,
            };

            (UserModel.findOne as jest.Mock).mockReturnValue({
                lean: jest.fn().mockResolvedValue(mockUser),
            });

            const result = await userRepo.findByEmail("test@example.com");

            expect(UserModel.findOne).toHaveBeenCalledWith({
                email: "test@example.com",
                __deleted: { $ne: true },
            });

            expect(result?.email).toBe("test@example.com");
        });
    });

    describe("CategoryMongoRepository - Queries", () => {
        let categoryRepo: CategoryMongoRepository;

        beforeEach(() => {
            categoryRepo = new CategoryMongoRepository();
        });

        it("should find categories by user (QUERY)", async () => {
            const mockCategories = [
                {
                    id: "cat-1",
                    userId: "user-123",
                    name: "Travel",
                    __deleted: false,
                },
                {
                    id: "cat-2",
                    userId: "user-123",
                    name: "Work",
                    __deleted: false,
                },
            ];

            (CategoryModel.find as jest.Mock).mockReturnValue({
                lean: jest.fn().mockResolvedValue(mockCategories),
            });

            const result = await categoryRepo.findByUser("user-123");

            expect(CategoryModel.find).toHaveBeenCalledWith(
                {
                    __deleted: { $ne: true },
                    $or: [{ "user.id": "user-123" }, { userId: "user-123" }],
                },
                {}
            );

            expect(result).toHaveLength(2);
            expect(result[0].name).toBe("Travel");
            expect(result[1].name).toBe("Work");
        });
    });

    describe("BatchMongoRepository - Queries", () => {
        let batchRepo: BatchMongoRepository;

        beforeEach(() => {
            batchRepo = new BatchMongoRepository();
        });

        it("should find batches by category (QUERY)", async () => {
            const mockBatches = [
                {
                    id: "batch-1",
                    categoryId: "cat-123",
                    createdAt: new Date(),
                    operation: "detect_objects",
                    __deleted: false,
                },
                {
                    id: "batch-2",
                    categoryId: "cat-123",
                    createdAt: new Date(),
                    operation: "enhance_image",
                    __deleted: false,
                },
            ];

            (BatchModel.find as jest.Mock).mockReturnValue({
                lean: jest.fn().mockResolvedValue(mockBatches),
            });

            const result = await batchRepo.findByCategory("cat-123");

            expect(BatchModel.find).toHaveBeenCalledWith({
                categoryId: "cat-123",
                __deleted: { $ne: true },
            });

            expect(result).toHaveLength(2);
            expect(result[0].operation).toBe("detect_objects");
        });
    });

    describe("ImageRequestMongoRepository - Queries", () => {
        let imageRequestRepo: ImageRequestMongoRepository;

        beforeEach(() => {
            imageRequestRepo = new ImageRequestMongoRepository();
        });

        it("should throw error on create (READ-ONLY)", async () => {
            await expect(imageRequestRepo.create()).rejects.toThrow(
                "ImageRequestMongoRepository is read-only"
            );
        });

        it("should find image requests by batch (QUERY)", async () => {
            const mockRequests = [
                {
                    id: "req-1",
                    userId: "user-123",
                    batchId: "batch-123",
                    signedUrl: "https://images.unsplash.com/photo-1517423440428-a5a00ad493e8",
                    processingMetadata: JSON.stringify({ format: "jpg" }),
                    timestamp: new Date(),
                    __deleted: false,
                },
            ];

            (ImageRequestModel.find as jest.Mock).mockReturnValue({
                lean: jest.fn().mockResolvedValue(mockRequests),
            });

            const result = await imageRequestRepo.findByBatch("batch-123");

            expect(ImageRequestModel.find).toHaveBeenCalledWith(
                {
                    __deleted: { $ne: true },
                    $or: [{ batchId: "batch-123" }, { batch_id: "batch-123" }],
                },
                {}
            );

            expect(result).toHaveLength(1);
            expect(result[0].batchId).toBe("batch-123");
        });

        it("should find image requests by user (QUERY)", async () => {
            const mockRequests = [
                {
                    id: "req-1",
                    user_id: "user-123",
                    batch_id: "batch-123",
                    signed_url: "https://images.unsplash.com/photo-1517423440428-a5a00ad493e8",
                    processing_metadata: JSON.stringify({ format: "jpg" }),
                    timestamp: new Date(),
                    __deleted: false,
                },
            ];

            (ImageRequestModel.find as jest.Mock).mockReturnValue({
                lean: jest.fn().mockResolvedValue(mockRequests),
            });

            const result = await imageRequestRepo.findByUser("user-123");

            expect(result).toHaveLength(1);
            expect(result[0].userId).toBe("user-123");
        });
    });
});