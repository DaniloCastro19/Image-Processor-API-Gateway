import { bootstrap } from "./app";
import KafkaAdapter from "./InfrastructureLayer/adapters/KafkaAdapter";
import WebSocketServerAdapter from "./InfrastructureLayer/adapters/WebSocketAdapter";
import https from 'https';
import { Express } from "express";
import fs from 'fs';

const sslOptions = {
    key: fs.readFileSync('key.pem'),
    cert: fs.readFileSync("cert.pem")
}

bootstrap().then((app: Express) => {

    const httpsServer = https.createServer(sslOptions, app);
    const kafkaAdapter = KafkaAdapter.getInstance();
    const wsAdapter = WebSocketServerAdapter.getInstance();
    wsAdapter.initialize(httpsServer);

    app.listen(3000, () => {
        console.log("App running on port 3000");
    });

    process.on('SIGINT', async () => {
        await kafkaAdapter.disconnect();
        wsAdapter.shutdown();
        process.exit(0);
    }); 

});

