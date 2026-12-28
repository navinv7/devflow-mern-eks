import Task from "../models/Task.js";

export async function getTasks(req, res) {
  const tasks = await Task.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json({ count: tasks.length, tasks });
}

export async function createTask(req, res) {
  const { title, description = "", priority = "medium", status = "todo" } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: "Task title is required" });

  const task = await Task.create({ title: title.trim(), description, priority, status, user: req.userId });
  res.status(201).json({ message: "Task created", task });
}

export async function updateTask(req, res) {
  const allowed = ["title", "description", "priority", "status"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  if (!Object.keys(updates).length) return res.status(400).json({ message: "No valid fields provided" });
  if (updates.title !== undefined && !updates.title.trim()) return res.status(400).json({ message: "Task title cannot be empty" });

  const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.userId }, updates, { new: true, runValidators: true });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ message: "Task updated", task });
}

export async function deleteTask(req, res) {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ message: "Task deleted" });
}

export async function getStats(req, res) {
  const [total, todo, inProgress, completed] = await Promise.all([
    Task.countDocuments({ user: req.userId }),
    Task.countDocuments({ user: req.userId, status: "todo" }),
    Task.countDocuments({ user: req.userId, status: "in-progress" }),
    Task.countDocuments({ user: req.userId, status: "completed" })
  ]);
  res.json({ stats: { total, todo, inProgress, completed } });
}
