import 'dotenv/config';
import env from 'env-var';

export const envs = {
    KAFKA_BROKER_CONNECTION_STRING: env.get('KAFKA_BROKER_CONNECTION_STRING').default("localhost:19092").asString,
    CLIENT_HOST_URL: env.get('CLIENT_HOST_URL').default("http://localhost:4200").asString,
    API_PORT: env.get('API_PORT').default(3000).asPortNumber,
    MYSQL_URL: process.env.DATABASE_URL ?? "",
    MONGO_URL: process.env.MONGO_URL ?? "mongodb://mongo:27017/pixpro_readmodel",
}

export const IMAGE_PROCESSING_TOPICS = {
    DETECT_OBJECTS: "image.detection.object.request",
    APPLY_EFFECTS: "image.apply.effects.request",
    ENHACE_IMAGE: "image.enhace.request",
}

export const IMAGE_RESPONSE_TOPICS = {
    DETECT_OBJECTS: "image.detection.object.response",
    APPLY_EFFECTS: "image.apply.effects.response",
    ENHACE_IMAGE: "image.enhace.response",
}
