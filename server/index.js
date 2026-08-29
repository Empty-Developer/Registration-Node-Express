const express = require("express");
const session = require("express-session");
const cors = require("cors");

const db = require("./config/db");

const authRoutes = require("./routes/authRoutes");

const app = express();

// cors middleware
app.use(
    cors({
        origin: "http://localhost:63342",
        credentials: true
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// session middleware
app.use(
    session({
        secret: "registration-secret",
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: false,
            maxAge: 1000 * 60 * 60 * 24
        }
    })
);

// registration, login
app.use("/auth", authRoutes);

app.get("/", (req, res) => {
    res.json({
        status: "success",
        message: "server is running"
    });
});

app.listen(3000, () => {
    console.log("Server started on http://localhost:3000");
});