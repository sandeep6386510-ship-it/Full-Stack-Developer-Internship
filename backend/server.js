import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";

const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
app.use(express.json());

let tasks = [
  { id: randomUUID(), title: "Complete internship Task 3", description: "Connect the React frontend with the REST API.", completed: false, createdAt: new Date().toISOString() },
  { id: randomUUID(), title: "Revise Java and DSA", description: "Practice one coding problem today.", completed: true, createdAt: new Date().toISOString() }
];

app.get("/api/health", (_req, res) => res.json({ status: "ok", message: "FocusFlow API is running" }));
app.get("/api/tasks", (_req, res) => res.json({ success: true, data: tasks }));

app.post("/api/tasks", (req, res) => {
  const title = String(req.body.title || "").trim();
  if (!title) return res.status(400).json({ success: false, message: "Task title is required." });
  const task = { id: randomUUID(), title, description: String(req.body.description || "").trim(), completed: false, createdAt: new Date().toISOString() };
  tasks.unshift(task);
  res.status(201).json({ success: true, data: task });
});

app.patch("/api/tasks/:id", (req, res) => {
  const task = tasks.find(item => item.id === req.params.id);
  if (!task) return res.status(404).json({ success: false, message: "Task not found." });
  if (typeof req.body.title === "string") {
    const title = req.body.title.trim();
    if (!title) return res.status(400).json({ success: false, message: "Task title cannot be empty." });
    task.title = title;
  }
  if (typeof req.body.description === "string") task.description = req.body.description.trim();
  if (typeof req.body.completed === "boolean") task.completed = req.body.completed;
  res.json({ success: true, data: task });
});

app.delete("/api/tasks/:id", (req, res) => {
  const before = tasks.length;
  tasks = tasks.filter(item => item.id !== req.params.id);
  if (tasks.length === before) return res.status(404).json({ success: false, message: "Task not found." });
  res.json({ success: true, message: "Task deleted successfully." });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error." });
});

app.listen(PORT, () => console.log(`FocusFlow API running at http://localhost:${PORT}`));
