import 'dotenv/config';
import env from 'env-var';

export const envs = {
    KAFKA_BROKER_CONNECTION_STRING: env.get('KAFKA_BROKER_CONNECTION_STRING').default("localhost:19092").asString,
    INDIVIDUAL_IMAGE_TOPIC: "image-single",
    BATCH_IMAGE_TOPIC: "image-batch"
}
