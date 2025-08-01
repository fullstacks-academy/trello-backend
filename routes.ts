import { Router } from "@oak/oak";
import {
  getColumns,
  getTasks,
  createColumn,
  reorderColumns,
  createTask,
  moveTask,
  reorderTasks,
  updateTask,
  deleteTask,
  deleteColumn,
  updateColumn,
} from "./database.ts";

const router = new Router({ prefix: "/api" });

router.get("/columns", (ctx) => {
  const columns = getColumns();
  ctx.response.body = columns;
});

router.put("/columns/:id", async (ctx) => {
  const { id } = ctx.params;
  const { title } = await ctx.request.body.json();
  const updatedColumn = updateColumn(id, title);
  ctx.response.body = updatedColumn;
});

router.post("/columns", async (ctx) => {
  const { id, title } = await ctx.request.body.json();
  const newColumn = createColumn(id, title);
  ctx.response.body = newColumn;
});

router.put("/columns/reorder", async (ctx) => {
  const { columns } = await ctx.request.body.json();
  reorderColumns(columns);
  ctx.response.body = { success: true };
});

router.delete("/columns/:id", (ctx) => {
  const { id } = ctx.params;
  deleteColumn(id);
  ctx.response.body = { success: true };
});

router.get("/tasks", (ctx) => {
  const tasks = getTasks();
  ctx.response.body = tasks;
});

router.post("/tasks", async (ctx) => {
  const { id, title, description, columnId } = await ctx.request.body.json();
  const newTask = createTask(id, title, description, columnId);
  ctx.response.body = newTask;
});

router.put("/tasks/move", async (ctx) => {
  const { taskId, newColumnId } = await ctx.request.body.json();
  moveTask(taskId, newColumnId);
  ctx.response.body = { success: true };
});

router.put("/tasks/reorder", async (ctx) => {
  const { tasks } = await ctx.request.body.json();
  reorderTasks(tasks);
  ctx.response.body = { success: true };
});

router.put("/tasks/:id", async (ctx) => {
  const { id } = ctx.params;
  const { title, description } = await ctx.request.body.json();
  const updatedTask = updateTask(id, title, description);
  ctx.response.body = updatedTask;
});

router.delete("/tasks/:id", (ctx) => {
  const { id } = ctx.params;
  deleteTask(id);
  ctx.response.body = { success: true };
});

router.get("/board", (ctx) => {
  const columns = getColumns();
  const tasks = getTasks();

  ctx.response.body = {
    columns,
    tasks,
  };
});

export { router };
