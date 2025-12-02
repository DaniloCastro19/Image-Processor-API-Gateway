import { bootstrap } from "./app.js";
import KafkaAdapter from "./InfrastructureLayer/adapters/KafkaAdapter.js";
import { Express } from "express";
import fs from 'fs';
import https from "https";
import WebSocketServerAdapter from "./InfrastructureLayer/adapters/WebSocketsAdapter.js";
import { logger } from "./InfrastructureLayer/logging/logger.js";
import { envs } from "./ApplicationLayer/config/environments.js";

const options = {
  key: fs.readFileSync('key.pem'),
  cert: fs.readFileSync('cert.pem')
};

bootstrap().then((app: Express) => {

    const server = https.createServer(options, app);
    const kafkaAdapter = KafkaAdapter.getInstance();
    const wsAdapter = WebSocketServerAdapter.getInstance();

    wsAdapter.initialize(server);

    server.listen(envs.API_PORT(), () => {
        logger.info(`App running on port ${envs.API_PORT()}`);
        logger.info("WebSocket server initialized");
    });

    process.on('SIGINT', async () => {
        await kafkaAdapter.disconnect();
        wsAdapter.shutdown();
        process.exit(0);
    }); 

});

