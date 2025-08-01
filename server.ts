import { Application } from "@oak/oak";
import { initDatabase } from "./database.ts";
import { corsMiddleware, healthCheckMiddleware } from "./middleware.ts";
import { router } from "./routes.ts";

initDatabase();

const app = new Application();
app.use(corsMiddleware);
app.use(router.routes());
app.use(router.allowedMethods());
app.use(healthCheckMiddleware);

const port = 8000;
console.log(`🚀 Server running on http://localhost:${port}`);
console.log(`📊 Database: board.db`);

await app.listen({ port });
