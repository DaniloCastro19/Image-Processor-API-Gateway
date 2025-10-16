import 'dotenv/config';
import env from 'env-var';

export const envs = {
    KAFKA_BROKER_CONNECTION_STRING: env.get('KAFKA_BROKER_CONNECTION_STRING').default("localhost:19092").asString,
}

export const IMAGE_PROCESSING_TOPICS = {
    DETECT_OBJECTS: "image.detection.object.request",
    APPLY_EFFECTS: "image.apply.effects.request",
    ENHACE_IMAGE: "image.apply.effects.request",
}
