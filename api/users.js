import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createUser } from "#db/queries/users";
import db from "#db/client";

const usersRouter = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

// POST /users/register
usersRouter.post("/register", async (req, res, next) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).send("Username and password required");
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUser(username, hashedPassword);

    // Sign the token with the user's ID
    const token = jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
    );

    // Send 201 status and raw token text to match test: expect(response.text).toMatch(/\w+\.\w+\.\w+/)
    res.status(201).send(token);
  } catch (error) {
    next(error);
  }
});

// POST /users/login
usersRouter.post("/login", async (req, res, next) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).send("Username and password required");
  }

  try {
    const {
      rows: [user],
    } = await db.query("SELECT * FROM users WHERE username = $1", [username]);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).send("Invalid credentials");
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
    );
    res.status(200).send(token);
  } catch (error) {
    next(error);
  }
});

export default usersRouter;
