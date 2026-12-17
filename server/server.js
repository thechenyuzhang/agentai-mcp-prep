import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import chat from "./chat.js";
import chatMCP from "./chat-mcp.js";
import { compareAnswers } from "./compare.js";

const app = express();
app.use(cors({ origin: "http://localhost:3000" }));

// Multer assigns distinct names, even if two uploads have the same basename.
const upload = multer({
  dest: "uploads/",
  fileFilter: (req, file, done) => done(null, file.mimetype === "application/pdf"),
});

let filePath;
app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Select one PDF." });
  filePath = req.file.path;
  return res.json({ uploaded: true });
});

app.get("/chat", compareAnswers(chat, chatMCP, () => filePath));

app.listen(5001, "localhost", () => {
  console.log("Agent AI is listening on http://localhost:5001");
});
