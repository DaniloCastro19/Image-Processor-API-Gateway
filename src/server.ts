import express from "express";

const app = express();


app.use("/", (req: express.Request, res: express.Response) => {
    res.send("Hello World!");
});

app.listen(3000, () => {
    console.log("App running on port 3000");
});


