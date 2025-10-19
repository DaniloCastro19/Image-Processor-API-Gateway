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

});

