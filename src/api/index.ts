import { Hono } from "hono";
import { cors } from "hono/cors";
import { db } from "./database";
import { settingsRoutes } from "./routes/settings";
import { transactionsRoutes } from "./routes/transactions";
import { sideHustlesRoutes } from "./routes/sideHustles";
import { investmentsRoutes } from "./routes/investments";
import { socialRoutes } from "./routes/social";
import { goalsRoutes } from "./routes/goals";
import { contentRoutes } from "./routes/content";
import { calendarRoutes } from "./routes/calendar";
import { agentRoutes } from "./routes/agent";
import { dashboardRoutes } from "./routes/dashboard";

const app = new Hono();

app.use("*", cors());

app.route("/api/settings", settingsRoutes);
app.route("/api/transactions", transactionsRoutes);
app.route("/api/side-hustles", sideHustlesRoutes);
app.route("/api/investments", investmentsRoutes);
app.route("/api/social", socialRoutes);
app.route("/api/goals", goalsRoutes);
app.route("/api/content", contentRoutes);
app.route("/api/calendar", calendarRoutes);
app.route("/api/agent", agentRoutes);
app.route("/api/dashboard", dashboardRoutes);

export default app;
