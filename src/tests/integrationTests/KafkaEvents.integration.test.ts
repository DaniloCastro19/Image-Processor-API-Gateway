import KafkaAdapter from "../../InfrastructureLayer/adapters/KafkaAdapter";

import { Kafka } from "kafkajs";

jest.mock("kafkajs");

describe("CQRS Event Bus (Kafka Integration)", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let mockProducer: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let mockConsumer: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let mockAdmin: any;
    let mockKafka: jest.Mocked<Kafka>;

    beforeEach(() => {
        // Limpiar la instancia del singleton antes de cada test
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (KafkaAdapter as any).instance = null;

        // Mock Producer
        mockProducer = {
            connect: jest.fn().mockResolvedValue(undefined),
            disconnect: jest.fn().mockResolvedValue(undefined),
            send: jest.fn().mockResolvedValue([]),
        };

        // Mock Consumer
        mockConsumer = {
            connect: jest.fn().mockResolvedValue(undefined),
            disconnect: jest.fn().mockResolvedValue(undefined),
            subscribe: jest.fn().mockResolvedValue(undefined),
            run: jest.fn().mockResolvedValue(undefined),
        };

        // Mock Admin
        mockAdmin = {
            connect: jest.fn().mockResolvedValue(undefined),
            disconnect: jest.fn().mockResolvedValue(undefined),
            createTopics: jest.fn().mockResolvedValue(true),
        };

        // Mock Kafka instance
        mockKafka = {
            producer: jest.fn().mockReturnValue(mockProducer),
            consumer: jest.fn().mockReturnValue(mockConsumer),
            admin: jest.fn().mockReturnValue(mockAdmin),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any;

        // Mockear the constructor of Kafka
        (Kafka as jest.MockedClass<typeof Kafka>).mockImplementation(() => mockKafka);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe("Producer - Publishing Events", () => {
        it("should connect producer successfully", async () => {
            const kafkaAdapter = KafkaAdapter.getInstance();
            const producer = await kafkaAdapter.getProducer();

            expect(mockProducer.connect).toHaveBeenCalledTimes(1);
            expect(producer).toBe(mockProducer);
        });

        it("should not reconnect if already connected", async () => {
            const kafkaAdapter = KafkaAdapter.getInstance();
            
            await kafkaAdapter.getProducer();
            await kafkaAdapter.getProducer();

            expect(mockProducer.connect).toHaveBeenCalledTimes(1);
        });

        it("should handle producer connection errors", async () => {
            mockProducer.connect.mockRejectedValueOnce(new Error("Connection failed"));

            const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

            const kafkaAdapter = KafkaAdapter.getInstance();
            await kafkaAdapter.getProducer();

            expect(consoleErrorSpy).toHaveBeenCalledWith(
                expect.stringContaining("Error connecting producer")
            );

            consoleErrorSpy.mockRestore();
        });

        it("should publish event to topic", async () => {
            const kafkaAdapter = KafkaAdapter.getInstance();
            const producer = await kafkaAdapter.getProducer();

            const testEvent = {
                requestId: "test-123",
                images: [{ imageData: "base64data" }],
            };

            await producer.send({
                topic: "detect-objects-topic",
                messages: [{ value: JSON.stringify(testEvent) }],
            });

            expect(mockProducer.send).toHaveBeenCalledWith({
                topic: "detect-objects-topic",
                messages: [{ value: JSON.stringify(testEvent) }],
            });
        });
    });

    describe("Consumer - Subscribing to Events", () => {
        it("should connect consumer successfully", async () => {
            const kafkaAdapter = KafkaAdapter.getInstance();
            const consumer = await kafkaAdapter.getConsumer();

            expect(mockConsumer.connect).toHaveBeenCalledTimes(1);
            expect(consumer).toBe(mockConsumer);
        });

        it("should subscribe to topics", async () => {
            const kafkaAdapter = KafkaAdapter.getInstance();
            const consumer = await kafkaAdapter.getConsumer();

            await consumer.subscribe({ topic: "detect-objects-topic" });

            expect(mockConsumer.subscribe).toHaveBeenCalledWith({
                topic: "detect-objects-topic",
            });
        });

        it("should run consumer with message handler", async () => {
            const kafkaAdapter = KafkaAdapter.getInstance();
            const consumer = await kafkaAdapter.getConsumer();

            const messageHandler = jest.fn();

            await consumer.run({
                eachMessage: messageHandler,
            });

            expect(mockConsumer.run).toHaveBeenCalledWith({
                eachMessage: messageHandler,
            });
        });

        it("should handle consumer connection errors", async () => {
            mockConsumer.connect.mockRejectedValueOnce(new Error("Consumer connection failed"));

            const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

            const kafkaAdapter = KafkaAdapter.getInstance();
            await kafkaAdapter.getConsumer();

            expect(consoleErrorSpy).toHaveBeenCalledWith(
                expect.stringContaining("Error connecting consumer")
            );

            consoleErrorSpy.mockRestore();
        });
    });

    describe("Admin - Topic Management", () => {
        it("should initialize topics successfully", async () => {
            const kafkaAdapter = KafkaAdapter.getInstance();
            await kafkaAdapter.executeAdminInitFunctions();

            expect(mockAdmin.connect).toHaveBeenCalledTimes(1);
            expect(mockAdmin.createTopics).toHaveBeenCalled();
        });

        it("should handle topic creation errors", async () => {
            mockAdmin.createTopics.mockRejectedValueOnce(new Error("Topic creation failed"));

            const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

            const kafkaAdapter = KafkaAdapter.getInstance();
            await kafkaAdapter.executeAdminInitFunctions();

            expect(consoleErrorSpy).toHaveBeenCalledWith(
                expect.stringContaining("Error creating Kafka topics"),
                expect.anything()
            );

        consoleErrorSpy.mockRestore();
    });
    });

    describe("Disconnect - Cleanup", () => {
        it("should disconnect all components", async () => {
            const kafkaAdapter = KafkaAdapter.getInstance();
            
            await kafkaAdapter.getProducer();
            await kafkaAdapter.getConsumer();
            await kafkaAdapter.executeAdminInitFunctions();

            await kafkaAdapter.disconnect();

            expect(mockProducer.disconnect).toHaveBeenCalledTimes(1);
            expect(mockConsumer.disconnect).toHaveBeenCalledTimes(1);
            expect(mockAdmin.disconnect).toHaveBeenCalledTimes(1);
        });

        it("should handle disconnect errors gracefully", async () => {
            mockProducer.disconnect.mockRejectedValueOnce(new Error("Disconnect failed"));

            const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

            const kafkaAdapter = KafkaAdapter.getInstance();
            await kafkaAdapter.getProducer();
            await kafkaAdapter.disconnect();

            expect(consoleErrorSpy).toHaveBeenCalledWith(
                expect.stringContaining("Error disconnecting producer")
            );

            consoleErrorSpy.mockRestore();
        });
    });
});