import "./lib/loadEnv.js"; // must stay first: other imports read process.env
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoute from "./routes/auth.route.js";
import userRoute from "./routes/user.route.js";
import postRoute from "./routes/post.route.js";
import chatRoute from "./routes/chat.route.js";
import messageRoute from "./routes/message.route.js";
import uploadRoute from "./routes/upload.route.js";
import { uploadsConfigured } from "./lib/cloudinary.js";
import { startLiveChat } from "./lib/liveChat.js";

const app = express();

// Behind a host's proxy, every request seems to come from the proxy, so the
// sign-in limits would lump all visitors together. TRUST_PROXY=1 makes
// Express read the visitor's address from the first proxy.
const proxyHops = Number(process.env.TRUST_PROXY);
if (proxyHops > 0) app.set("trust proxy", proxyHops);

// Only the client's own site may call the API with the sign-in cookie.
// Without CLIENT_URL no site may (fail closed), and we say so.
const clientUrl = process.env.CLIENT_URL;
if (!clientUrl) {
  console.warn("CLIENT_URL is not set: browsers will refuse every request from the client.");
}
app.use(
  cors({
    origin: clientUrl || false,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

if (!uploadsConfigured()) {
  console.warn("Cloudinary is not set up (CLOUDINARY_* in .env): photo uploads are turned off.");
}
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/posts", postRoute);
app.use("/api/chats", chatRoute);
app.use("/api/messages", messageRoute);
app.use("/api/uploads", uploadRoute);

// No route matched.
app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

// Errors Express raises itself, e.g. a request body that isn't valid JSON.
// (Express needs all four parameters to treat this as an error handler.)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request body isn't valid JSON" });
  }
  console.log(err);
  res.status(500).json({ message: "Something went wrong" });
});

const port = process.env.PORT || 8800;

const server = app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
startLiveChat(server, clientUrl);
