import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import hubRoutes from "./routes/hubRoutes.js";
import parcelRoutes from "./routes/parcelRoutes.js";
import requestLogger from "./middleware/requestLogger.js";
import { globalErrorHandler, notFound } from "./middleware/errorHandlers.js";
import "./listeners/notificationListener.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "20kb" }));
app.use(requestLogger);
app.get("/health", (_request, response) => response.status(200).json({ status: "ok" }));
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);
app.use(notFound);
app.use(globalErrorHandler);

export default app;
