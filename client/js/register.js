const registerForm = document.getElementById("register-form");
const captchaQuestion = document.getElementById("captcha-question");
const errorMessage = document.getElementById("error-message");

const loadCaptcha = async () => {
    try {
        const response = await fetch("http://localhost:3000/auth/captcha", {
            credentials: "include"
        });

        const data = await response.json();

        captchaQuestion.textContent = data.data.question;
    } catch (error) {
        errorMessage.textContent = "failed load captcha";
    }
};

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    errorMessage.textContent = "";

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("password-confirm").value;
    const captchaAnswer = document.getElementById("captcha").value.trim();

    // check if all fields are filled
    if (
        !username ||
        !email ||
        !password ||
        !confirmPassword ||
        !captchaAnswer
    ) {
        errorMessage.textContent = "all fields required";
        return;
    }

    // check username
    if (!/^[a-zA-Z0-9]{3,20}$/.test(username)) {
        errorMessage.textContent =
            "Username must contain only letters and numbers and be 3-20 characters long";
        return;
    }

    // check email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errorMessage.textContent = "Invalid email";
        return;
    }

    // check password
    if (!/^(?=.*[A-Za-z])(?=.*\d).{6,}$/.test(password)) {
        errorMessage.textContent =
            "Password must be at least 6 characters long and contain letters and numbers";
        return;
    }

    // check if passwords match
    if (password !== confirmPassword) {
        errorMessage.textContent = "The passwords dont match";
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:3000/auth/registration",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    username,
                    email,
                    password,
                    confirmPassword,
                    captchaAnswer
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            errorMessage.textContent = data.error;

            await loadCaptcha();

            document.getElementById("captcha").value = "";

            return;
        }

        window.location.href = "login.html?registered=true";
    } catch (error) {
        errorMessage.textContent = "internal server error";
    }
});

loadCaptcha();