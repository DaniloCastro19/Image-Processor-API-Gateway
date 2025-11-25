import 'dotenv/config';
import env from 'env-var';

export const envs = {
    KAFKA_BROKER_CONNECTION_STRING: env.get('KAFKA_BROKER_CONNECTION_STRING').default("localhost:19092").asString,
    API_PORT: env.get('API_PORT').default(3000).asPortNumber,
    MYSQL_URL: process.env.DATABASE_URL ?? "",
    MONGO_URL: process.env.MONGO_URL ?? "mongodb://mongo:27017/pixpro_readmodel",
    JWT_SECRET: env.get("JWT_SECRET").default("test-jwt-secret").asString(),
    JWT_EXPIRES_IN: env.get("JWT_EXPIRES_IN").default("1h").asString(),
}

export const NOTIFICATIONS_TOPICS = {
    NOTIFICATIONS_REQUEST: 'notification.request',
    NOTIFICATIONS_RESPONSE: 'notification.response'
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
