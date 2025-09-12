import type { Context, Next } from "@oak/oak";

export async function corsMiddleware(ctx: Context, next: Next) {
  ctx.response.headers.set("Access-Control-Allow-Origin", "*");
  ctx.response.headers.set(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE",
  );
  ctx.response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  await next();
}

export function healthCheckMiddleware(ctx: Context) {
  if (ctx.request.url.pathname === "/health") {
    ctx.response.body = { status: "ok", timestamp: new Date().toISOString() };
  }
}
