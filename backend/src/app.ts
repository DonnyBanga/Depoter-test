import express, { Request, Response } from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import importRoutes from "./routes/import.routes";

dotenv.config();
connectDB();

const app = express();

app.use(express.json());

// Routes
app.get('/', (_req: Request, res: Response) => { res.status(200).json({ message: 'Hello World!', status: 200 }); })

app.use("/api/import", importRoutes);


// Start server
app.listen(process.env.PORT, () => {
    console.log(`App is listening at http://localhost:${process.env.PORT}` + ' server type ' + process.env.NODE_ENV)
})