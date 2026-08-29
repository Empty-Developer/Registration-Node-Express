const loginForm = document.getElementById("login-form");
const captchaQuestion = document.getElementById("captcha-question");
const errorMessage = document.getElementById("error-message");
const successMessage = document.getElementById("success-message");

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

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    errorMessage.textContent = "";

    const login = document.getElementById("username-email").value.trim();
    const password = document.getElementById("password").value;
    const captchaAnswer = document.getElementById("captcha").value.trim();

    // check if all fields are filled
    if (!login || !password || !captchaAnswer) {
        errorMessage.textContent = "all fields required";
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                login,
                password,
                captchaAnswer
            })
        });

        const data = await response.json();

        if (!response.ok) {
            errorMessage.textContent = data.error;

            await loadCaptcha();

            document.getElementById("captcha").value = "";

            return;
        }

        window.location.href = "profile.html";
    } catch (error) {
        errorMessage.textContent = "internal server error";
    }
});

const params = new URLSearchParams(window.location.search);

if (params.get("registered") === "true") {
    successMessage.textContent =
        "Registration successful! Log in.";
}

loadCaptcha();