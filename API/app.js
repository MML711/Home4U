import "./lib/loadEnv.js"; // must stay first: other imports read process.env
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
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

// No other site may show these pages in a frame, where it could trick a
// visitor into clicking (say) Delete. Browsers mustn't guess a file's type
// from its content. And the server doesn't say what it runs on.
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("Content-Security-Policy", "frame-ancestors 'none'");
  res.setHeader("X-Frame-Options", "DENY"); // the same, for older browsers
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});

// Behind a host's proxy, every request seems to come from the proxy, so the
// sign-in limits would lump all visitors together. TRUST_PROXY=1 makes
// Express read the visitor's address from the first proxy.
const proxyHops = Number(process.env.TRUST_PROXY);
if (proxyHops > 0) app.set("trust proxy", proxyHops);

// Only the client's own site may call the API with the sign-in cookie.
// On Render, that's the service's own address unless CLIENT_URL says
// otherwise. Without either, no site may (fail closed), and we say so.
const clientUrl = process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL;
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

// The built website (npm run build in CLIENT). When it's there, the API
// serves it too, so one server runs the whole app at one address, which is
// how it's hosted. In development, Vite serves the website instead.
const websiteDir = fileURLToPath(new URL("../CLIENT/dist", import.meta.url));
const websitePage = path.join(websiteDir, "index.html");
if (existsSync(websitePage)) {
  app.use(
    express.static(websiteDir, {
      index: false, // the page itself comes from below
      // Built files have their content's fingerprint in their name, so they
      // can be kept for a year. Anything else is checked again each time.
      setHeaders: (res, file) => {
        const built = file.startsWith(path.join(websiteDir, "assets") + path.sep);
        res.setHeader("Cache-Control", built ? "public, max-age=31536000, immutable" : "no-cache");
      },
    })
  );
  // Every page address (/, /list, /profile, a listing's id...) gets the app,
  // which then shows that page. Not the API, and not a missing file (a name
  // with an extension), which should stay a 404.
  app.use((req, res, next) => {
    const isApi = req.path === "/api" || req.path.startsWith("/api/");
    const isPage = (req.method === "GET" || req.method === "HEAD") && !isApi && !path.extname(req.path);
    if (!isPage || !req.accepts("html")) return next();
    res.sendFile(websitePage, { headers: { "Cache-Control": "no-cache" } });
  });
}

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
