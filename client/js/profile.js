const welcomeMessage = document.getElementById("welcome-message");
const email = document.getElementById("email");
const createdAt = document.getElementById("created-at");
const role = document.getElementById("role");
const logoutButton = document.getElementById("logout-button");

const loadProfile = async () => {
    try {
        const response = await fetch("http://localhost:3000/auth/profile", {
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
            window.location.href = "login.html";
            return;
        }

        const user = data.data.user;

        welcomeMessage.textContent =
            `Welcome, ${user.username}!`;

        email.textContent = user.email;
        createdAt.textContent = user.created_at;
        role.textContent = user.role;
    } catch (error) {
        window.location.href = "login.html";
    }
};

logoutButton.addEventListener("click", async () => {
    try {
        await fetch("http://localhost:3000/auth/logout", {
            method: "POST",
            credentials: "include"
        });

        window.location.href = "login.html";
    } catch (error) {
        console.error(error);
    }
});

loadProfile();