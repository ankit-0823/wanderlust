if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStoreModule = require("connect-mongo");
const MongoStore = MongoStoreModule.create ? MongoStoreModule : MongoStoreModule.default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const paymentRouter = require("./routes/payment.js");
const hostRouter = require("./routes/host.js");
const pageRouter = require("./routes/pages.js");
const { isLoggedIn, isHost } = require("./middleware.js");

const isProduction = process.env.NODE_ENV === "production";
const MONGO_URL =
  process.env.MONGO_URL ||
  (isProduction ? null : "mongodb://127.0.0.1:27017/wanderlust");
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  (isProduction ? null : "dev-only-session-secret");

if (!MONGO_URL) {
  throw new Error("MONGO_URL environment variable is required in production.");
}
if (!SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable is required in production.");
}

if (isProduction) {
  app.set("trust proxy", 1);
}

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const store = MongoStore.create({
  mongoUrl: MONGO_URL,
  crypto: {
    secret: SESSION_SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", (err) => {
  console.log("ERROR in MONGO SESSION STORE", err);
});

const sessionOptions = {
  store,
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
  },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

// Root route – redirect to listings
app.get("/", (req, res) => {
  res.redirect("/listings");
});

// Routes
app.use("/host", isLoggedIn, isHost, hostRouter);
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);
app.use("/payment", paymentRouter);
app.use("/", pageRouter);

// Catch all unknown routes
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});

// Error handler
app.use((err, req, res, next) => {
  let {statusCode=500, message = "Something went wrong"} = err;
  res.status(statusCode).render("error.ejs", { message });
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`server is listening to port ${PORT}`);
});