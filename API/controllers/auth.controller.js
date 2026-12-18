import bcrypt from "bcrypt";
import prisma from "../lib/prisma.js";
import { endSession, startSession } from "../lib/session.js";
import { checkAvailable, toPublicUser } from "../lib/users.js";
import { sendError } from "../lib/http.js";
import { checkEmail, checkNewPassword, checkUsername } from "../lib/validate.js";

export const register = async (req, res) => {
  try {
    const username = checkUsername(req.body.username);
    const email = checkEmail(req.body.email);
    const password = checkNewPassword(req.body.password);
    await checkAvailable({ username, email });

    // HASH THE PASSWORD
    const hashedPassword = await bcrypt.hash(password, 10);

    // CREATE A NEW USER AND SAVE TO DB
    await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
      },
    });

    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    sendError(res, err, "Failed to create user");
  }
};

export const login = async (req, res) => {
  const { username, password } = req.body;

  if (typeof username !== "string" || !username || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Enter your username and password" });
  }

  try {
    // CHECK IF THE USER EXISTS
    const user = await prisma.user.findUnique({where: {username}});

    if(!user) return res.status(401).json({message: "Invalid Credentials"});

    // CHECK IF THE PASSWORD IS CORRECT
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if(!isPasswordValid) return res.status(401).json({message: "Invalid Credentials"});

    startSession(res, user);
    res.status(200).json(toPublicUser(user));
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to login" });
  }
};

export const logout = (req, res) => {
  endSession(res);
  res.status(200).json({ message: "Logout Successful" });
};
