import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import functionSheetRoutes from "./routes/function-sheet.routes";
import departmentRoutes from "./routes/department.routes";
import venueRoutes from "./routes/venue.routes";
import distributionRoutes from "./routes/distribution.routes";
import userRoutes from "./routes/user.routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/function-sheets", functionSheetRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/venues", venueRoutes);

// 🔄 SEBELUMNYA: app.use("/api/distributions", distributionRoutes)
// 🔄 SEKARANG: prefix-nya cuma "/api", karena path lengkapnya sudah
// didefinisikan sendiri di dalam distribution.routes.ts
// (contoh: "/:sheetId/distributions" dan "/distributions/:id")
app.use("/api", distributionRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Inna Connect Backend is running!",
    });
});

app.get("/test", (req, res) => {
    res.json({
        message: "Route test berhasil",
    });
});

export default app;