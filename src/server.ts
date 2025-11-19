import { bootstrap } from "./app";
import KafkaAdapter from "./InfrastructureLayer/adapters/KafkaAdapter";
import WebSocketServerAdapter from "./InfrastructureLayer/adapters/WebSocketAdapter";
import http from 'http';
import { Express } from "express";

bootstrap().then((app: Express) => {

    const wsServer = http.createServer(app);
        
    const kafkaAdapter = KafkaAdapter.getInstance();
    const wsAdapter = WebSocketServerAdapter.getInstance();
    wsAdapter.initialize(wsServer);

    app.listen(3000, () => {
        console.log("App running on port 3000");
    });

    process.on('SIGINT', async () => {
        await kafkaAdapter.disconnect();
        wsAdapter.shutdown();
        process.exit(0);
    }); 

});

