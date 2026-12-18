import "./lib/loadEnv.js"; // must stay first: other imports read process.env
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoute from "./routes/auth.route.js";
import userRoute from "./routes/user.route.js";
import postRoute from "./routes/post.route.js";
import chatRoute from "./routes/chat.route.js";
import messageRoute from "./routes/message.route.js";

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
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/posts", postRoute);
app.use("/api/chats", chatRoute);
app.use("/api/messages", messageRoute);

app.use((req, res) => {
  console.log("hiiii");
  res.send("Good morning");
});

const port = process.env.PORT || 8800;

app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
