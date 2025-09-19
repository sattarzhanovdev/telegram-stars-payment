import express from "express";
import fetch from "node-fetch";
import crypto from "crypto";

const app = express();
app.use(express.json());

// отдаём фронт
app.use(express.static("public"));

// тестовый маршрут
app.get("/ping", (req, res) => {
  res.json({ msg: "pong" });
});

app.listen(3000, () => console.log("http://localhost:3000"));