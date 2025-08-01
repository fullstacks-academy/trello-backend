import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("board.db");

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS columns (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      column_id TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (column_id) REFERENCES columns (id) ON DELETE CASCADE
    )
  `);

  const columnCount = db.prepare("SELECT COUNT(*) as count FROM columns").get()
    ?.count as number;
  if (columnCount === 0) {
    db.exec(`
      INSERT INTO columns (id, title, order_index) VALUES
      ('col-1', 'To Do', 0),
      ('col-2', 'In Progress', 1),
      ('col-3', 'Done', 2)
    `);

    db.exec(`
      INSERT INTO tasks (id, title, description, column_id, order_index) VALUES
      ('task-1', 'Learn Deno', 'Learn the basics of Deno framework', 'col-1', 0),
      ('task-2', 'Build API', 'Create REST API endpoints', 'col-2', 0),
      ('task-3', 'Deploy App', 'Deploy the application', 'col-3', 0)
    `);
  }
}

export function getColumns() {
  return db.prepare("SELECT * FROM columns ORDER BY order_index").all();
}

export function getTasks() {
  return db
    .prepare("SELECT * FROM tasks ORDER BY column_id, order_index")
    .all();
}

export function createColumn(id: string, title: string) {
  const orderIndex =
    (db.prepare("SELECT MAX(order_index) as max_order FROM columns").get()
      ?.max_order as number) || 0;

  db.prepare(
    "INSERT INTO columns (id, title, order_index) VALUES (?, ?, ?)"
  ).run(id, title, orderIndex + 1);

  return db.prepare("SELECT * FROM columns WHERE id = ?").get(id);
}

export function reorderColumns(columns: Array<{ id: string }>) {
  for (let i = 0; i < columns.length; i++) {
    db.prepare("UPDATE columns SET order_index = ? WHERE id = ?").run(
      i,
      columns[i].id
    );
  }
}

export function createTask(
  id: string,
  title: string,
  description: string,
  columnId: string
) {
  const orderIndex =
    (db
      .prepare(
        "SELECT MAX(order_index) as max_order FROM tasks WHERE column_id = ?"
      )
      .get(columnId)?.max_order as number) || 0;

  db.prepare(
    "INSERT INTO tasks (id, title, description, column_id, order_index) VALUES (?, ?, ?, ?, ?)"
  ).run(id, title, description, columnId, orderIndex + 1);

  return db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
}

export function moveTask(taskId: string, newColumnId: string) {
  const orderIndex =
    (db
      .prepare(
        "SELECT MAX(order_index) as max_order FROM tasks WHERE column_id = ?"
      )
      .get(newColumnId)?.max_order as number) || 0;

  db.prepare(
    "UPDATE tasks SET column_id = ?, order_index = ? WHERE id = ?"
  ).run(newColumnId, orderIndex + 1, taskId);
}

export function reorderTasks(
  tasks: Array<{ id: string; column_id: string; order_index: number }>
) {
  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];

    db.prepare(
      "UPDATE tasks SET column_id = ?, order_index = ? WHERE id = ?"
    ).run(task.column_id, task.order_index, task.id);
  }
}

export function updateTask(id: string, title: string, description: string) {
  db.prepare("UPDATE tasks SET title = ?, description = ? WHERE id = ?").run(
    title,
    description,
    id
  );

  return db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
}

export function deleteTask(id: string) {
  db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
}

export function deleteColumn(id: string) {
  db.prepare("DELETE FROM columns WHERE id = ?").run(id);
}

export function updateColumn(id: string, title: string) {
  db.prepare("UPDATE columns SET title = ? WHERE id = ?").run(title, id);

  return db.prepare("SELECT * FROM columns WHERE id = ?").get(id);
}
