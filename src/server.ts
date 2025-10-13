import { Request, Response } from "express";
import app from "./app";
import KafkaAdapter from "./InfrastructureLayer/adapters/kafka.adapter";
import { envs } from "./ApplicationLayer/config/environments";

const KAFKA_BROKER_CONNECTION_STRING:string = envs.KAFKA_BROKER_CONNECTION_STRING();

const kafkaAdapter = new KafkaAdapter("PixProBroker", [KAFKA_BROKER_CONNECTION_STRING]);
app.use("/", (req: Request, res: Response) => {
    res.send("API Healthy");
});

app.listen(3000, () => {
    console.log("App running on port 3000");
});

process.on('SIGINT', async () => {
    await kafkaAdapter.disconnect();
    process.exit(0);
}); 

