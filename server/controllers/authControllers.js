const db = require("../config/db");
const { hashPassword, verifyPassword } = require("../utils/password");
const { setCaptcha, verifyCaptcha } = require("../utils/captcha");

const registration = async (req, res) => {
    try {
        const {
            username,
            email,
            password,
            confirmPassword,
            captchaAnswer
        } = req.body;

        // check if all fields are filled
        if (
            !username ||
            !email ||
            !password ||
            !confirmPassword ||
            captchaAnswer === undefined ||
            captchaAnswer === ""
        ) {
            return res.status(400).json({
                error: "All fields are required"
            });
        }

        // check username
        if (!/^[a-zA-Z0-9]{3,20}$/.test(username)) {
            return res.status(400).json({
                error: "Username must contain only letters and numbers and be 3-20 characters long"
            });
        }

        // check email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                error: "Invalid email"
            });
        }

        // check password
        if (!/^(?=.*[A-Za-z])(?=.*\d).{6,}$/.test(password)) {
            return res.status(400).json({
                error: "Password must be at least 6 characters long and contain letters and numbers"
            });
        }

        // check if passwords match
        if (password !== confirmPassword) {
            return res.status(400).json({
                error: "Пароли не совпадают"
            });
        }

        // check captcha
        const isCaptchaValid = verifyCaptcha(req, captchaAnswer);

        if (!isCaptchaValid) {
            setCaptcha(req);

            return res.status(400).json({
                error: "Неверный ответ капчи"
            });
        }

        // check if user already exists
        const userExist = db
            .prepare("SELECT id FROM users WHERE username = ?")
            .get(username);

        if (userExist) {
            setCaptcha(req);

            return res.status(400).json({
                error: "Пользователь с таким именем уже существует"
            });
        }

        // check if user email already exists
        const emailExist = db
            .prepare("SELECT id FROM users WHERE email = ?")
            .get(email);

        if (emailExist) {
            setCaptcha(req);

            return res.status(400).json({
                error: "Пользователь с таким email уже зарегистрирован"
            });
        }

        // hash password
        const hashedPassword = await hashPassword(password);

        // create user
        const user = db
            .prepare(`
                INSERT INTO users (
                    username,
                    email,
                    password_hash
                )
                VALUES (?, ?, ?)
            `)
            .run(username, email, hashedPassword);

        setCaptcha(req);

        res.status(201).json({
            status: "success",
            message: "Регистрация успешна! Войдите в систему.",
            data: {
                user: {
                    id: user.lastInsertRowid,
                    username,
                    email
                }
            }
        });
    } catch (error) {
        return res.status(500).json({
            error: "Internal server error"
        });
    }
};

const login = async (req, res) => {
    try {
        const {
            login,
            password,
            captchaAnswer
        } = req.body;

        // check if all fields are filled
        if (
            !login ||
            !password ||
            captchaAnswer === undefined ||
            captchaAnswer === ""
        ) {
            return res.status(400).json({
                error: "All fields are required"
            });
        }

        // check captcha
        const isCaptchaValid = verifyCaptcha(req, captchaAnswer);

        if (!isCaptchaValid) {
            setCaptcha(req);

            return res.status(400).json({
                error: "Неверный ответ капчи"
            });
        }

        // check if user login or email exists in the table
        const user = db
            .prepare(`
                SELECT *
                FROM users
                WHERE username = ? OR email = ?
            `)
            .get(login, login);

        if (!user) {
            setCaptcha(req);

            return res.status(400).json({
                error: "Неверный логин или пароль"
            });
        }

        // check if user password
        const isPasswordValid = await verifyPassword(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            setCaptcha(req);

            return res.status(400).json({
                error: "Неверный логин или пароль"
            });
        }

        // create session
        req.session.userId = user.id;
        req.session.username = user.username;

        setCaptcha(req);

        res.status(200).json({
            status: "success",
            data: {
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email
                }
            }
        });
    } catch (error) {
        return res.status(500).json({
            error: "Internal server error"
        });
    }
};

const logout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                error: "Internal server error"
            });
        }

        res.status(200).json({
            status: "success",
            message: "logout success"
        });
    });
};

const profile = (req, res) => {
    try {
        // get user from database
        const user = db
            .prepare(`
                SELECT id, username, email, created_at
                FROM users
                WHERE id = ?
            `)
            .get(req.session.userId);

        if (!user) {
            return res.status(401).json({
                error: "User no longer exists"
            });
        }

        res.status(200).json({
            status: "success",
            data: {
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    created_at: user.created_at,
                    role: "Пользователь"
                }
            }
        });
    } catch (error) {
        return res.status(500).json({
            error: "Internal server error"
        });
    }
};

const captcha = (req, res) => {
    // generate new captcha
    const question = setCaptcha(req);

    res.status(200).json({
        status: "success",
        data: {
            question
        }
    });
};

module.exports = {
    registration,
    login,
    logout,
    profile,
    captcha
};