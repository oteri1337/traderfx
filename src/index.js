// App
require("./env");
const path = require("path");
const crypto = require("crypto");
const express = require("express");
const session = require("express-session");
const fileUpload = require("express-fileupload");

const isProduction = process.env.NODE_ENV === "production";

let sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
  if (isProduction) {
    console.error("SESSION_SECRET must be set when NODE_ENV=production");
    process.exit(1);
  }
  // Random per-process secret for local development: sessions reset on restart.
  sessionSecret = crypto.randomBytes(32).toString("hex");
  console.warn("SESSION_SECRET is not set; using a temporary secret (dev only)");
}

const app = express();

app.disable("x-powered-by");

// Behind a reverse proxy / PaaS (Render, Heroku, Nginx...) so secure cookies work
if (process.env.TRUST_PROXY !== "false" && isProduction) {
  app.set("trust proxy", 1);
}

app.use(fileUpload({ limits: { fileSize: 10 * 1024 * 1024 }, abortOnLimit: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middlewares
app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: true,
    cookie: {
      maxAge: 3600000,
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction ? "auto" : false,
    },
  })
);

// Routes
const XpubRouter = require("./routers/XpubRouter");
const RatesRouter = require("./routers/RatesRouter");
const UsersRouter = require("./routers/UsersRouter");
const AdminsRouter = require("./routers/AdminsRouter");
const OrdersRouter = require("./routers/OrdersRouter");
const GroupsRouter = require("./routers/GroupsRouter");
const ProductsRouter = require("./routers/ProductsRouter");
const ParentgroupsRouter = require("./routers/ParentgroupsRouter");
const TransactionsRouter = require("./routers/TransactionsRouter");
const NairaTransactionsRouter = require("./routers/NairaTransactionsRouter");

app.use("/api", XpubRouter);
app.use("/api", UsersRouter);
app.use("/api", RatesRouter);
app.use("/api", OrdersRouter);
app.use("/api", GroupsRouter);
app.use("/api", AdminsRouter);
app.use("/api", ProductsRouter);
app.use("/api", ParentgroupsRouter);
app.use("/api", TransactionsRouter);
app.use("/api", NairaTransactionsRouter);

const publicPath = path.resolve(__dirname, "../public_html/");

// index: false so "/" is rendered from index.ejs like every other page
app.use(express.static(publicPath, { index: false }));
app.set("view engine", "ejs");
app.set("views", publicPath);

app.get("*", (request, response) => {
  return response.render("index.ejs", {
    appName: process.env.PWA_NAME || "TraderFX",
    tawkEmbedId: process.env.TAWK_EMBED_ID || "",
  });
});

const port = process.env.PORT || 1027;

app.listen(port, () => {
  console.log(`server running on http://localhost:${port}`);
});
