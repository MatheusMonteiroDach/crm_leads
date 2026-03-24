const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
const db = new sqlite3.Database("./crm.db");

app.use(cors());
app.use(express.json());

const JWT_SECRET = "supersecretkey";

// ======================
// TABELA USERS
// ======================
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'gestor'
  )
`);

// ======================
// TABELA LEADS
// ======================
db.run(`
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    status TEXT NOT NULL
  )
`);

// ======================
// CRIAR MASTER
// ======================
const masterEmail = "monteiro@crm.com";
const masterPassword = "123456";

db.get("SELECT * FROM users WHERE email = ?", [masterEmail], (err, row) => {
  if (!row) {
    const hash = bcrypt.hashSync(masterPassword, 10);
    db.run(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      ["Monteiro", masterEmail, hash, "master"],
      () => console.log("Usuário mestre criado")
    );
  }
});

// ======================
// MIDDLEWARE JWT
// ======================
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Token necessário" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Token inválido" });
    req.user = user;
    next();
  });
}

// ======================
// LOGIN
// ======================
app.post("/auth/login", (req, res) => {
  const { email, password } = req.body;

  db.get("SELECT * FROM users WHERE email = ?", [email], (err, user) => {
    if (!user) return res.status(400).json({ message: "Email ou senha inválidos" });

    if (!bcrypt.compareSync(password, user.password_hash)) {
      return res.status(400).json({ message: "Email ou senha inválidos" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      token,
      role: user.role,
      name: user.name
    });
  });
});

// ======================
// CRIAR USUÁRIO (MASTER)
// ======================
app.post("/users", authenticateToken, (req, res) => {
  if (req.user.role !== "master") {
    return res.status(403).json({ message: "Acesso negado" });
  }

  const { name, email, password, role } = req.body;

  const hash = bcrypt.hashSync(password, 10);

  db.run(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
    [name, email, hash, role || "gestor"],
    function (err) {
      if (err) return res.status(400).json({ message: "Email já cadastrado" });

      res.json({ id: this.lastID, name, email, role });
    }
  );
});

// ======================
// LEADS
// ======================
app.get("/leads", authenticateToken, (req, res) => {
  db.all("SELECT * FROM leads", [], (err, rows) => {
    res.json(rows);
  });
});

app.post("/leads", authenticateToken, (req, res) => {
  const { name, email, status } = req.body;

  db.run(
    "INSERT INTO leads (name, email, status) VALUES (?, ?, ?)",
    [name, email, status],
    function (err) {
      res.json({ id: this.lastID, name, email, status });
    }
  );
});

app.put("/leads/:id", authenticateToken, (req, res) => {
  const { status } = req.body;

  db.run(
    "UPDATE leads SET status = ? WHERE id = ?",
    [status, req.params.id],
    () => res.json({ id: req.params.id, status })
  );
});

app.delete("/leads/:id", authenticateToken, (req, res) => {
  db.run(
    "DELETE FROM leads WHERE id = ?",
    [req.params.id],
    () => res.json({ id: req.params.id })
  );
});

// ======================
app.listen(3000, () =>
  console.log("🔥 Servidor rodando em http://localhost:3000")
);