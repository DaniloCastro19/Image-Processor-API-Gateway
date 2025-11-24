import { bootstrap } from "./app";
import KafkaAdapter from "./InfrastructureLayer/adapters/KafkaAdapter";
import { Express } from "express";

bootstrap().then((app: Express) => {
        
    const kafkaAdapter = KafkaAdapter.getInstance();

    app.listen(3000, () => {
        console.log("App running on port 3000");
    });

    process.on('SIGINT', async () => {
        await kafkaAdapter.disconnect();
        process.exit(0);
    }); 

    process.on('uncaughtException', (err) => {
        console.error('Uncaught Exception', err);
    });
    process.on('unhandledRejection', (reason) => {
        console.error('Unhandled Rejection', reason);
    });

});

