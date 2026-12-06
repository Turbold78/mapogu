// ҮЗҮҮЛЭХ ХУВИЛБАР: бүртгэл зөвхөн энэ хөтөч дээр хадгалагдана
const message = document.getElementById("message");
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

function getUsers() {
    return JSON.parse(localStorage.getItem("mapogu-users") || "[]");
}

// Нууц үгийг шууд бичвэрээр нь хадгалахгүйн тулд хувиргана
async function hashText(text) {
    const bytes = new TextEncoder().encode(text);
    const buffer = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(buffer), function (b) {
        return b.toString(16).padStart(2, "0");
    }).join("");
}

function value(id) {
    return document.getElementById(id).value;
}

// ===== БҮРТГҮҮЛЭХ =====
if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();                      // хуудас дахин ачаалахгүй
        const name = value("name").trim();
        const email = (value("username").trim() + "@mandakh.org").toLowerCase();
        const password = value("password");

        if (!name) { message.textContent = "Нэрээ оруулна уу."; return; }
        if (password !== value("confirm")) {
            message.textContent = "Нууц үг таарахгүй байна.";
            return;
        }

        try {
            const users = getUsers();
            if (users.some(function (u) { return u.email === email; })) {
                message.textContent = "Энэ хэрэглэгчийн нэр бүртгэлтэй байна.";
                return;
            }
            users.push({ name: name, email: email, password: await hashText(password) });
            localStorage.setItem("mapogu-users", JSON.stringify(users));
            location.href = "login.html";
        } catch (err) {
            message.textContent = "Бүртгэж чадсангүй. Хөтчийн тохиргоогоо шалгана уу.";
        }
    });
}

// ===== НЭВТРЭХ =====
if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const email = value("email").trim().toLowerCase();

        try {
            const hashed = await hashText(value("password"));
            const user = getUsers().find(function (u) {
                return u.email === email && u.password === hashed;
            });
            if (!user) {
                message.textContent = "И-мэйл эсвэл нууц үг буруу байна.";
                return;
            }
            message.textContent = "Тавтай морил, " + user.name + "!";
            loginForm.reset();
        } catch (err) {
            message.textContent = "Нэвтэрч чадсангүй. Хөтчийн тохиргоогоо шалгана уу.";
        }
    });
}

// "Татгалзах" дарвал форм цэвэрлэгдэнэ
if (registerForm) {
    registerForm.addEventListener("reset", function () {
        message.textContent = "Нөхцөлийг зөвшөөрөөгүй тул бүртгэгдсэнгүй.";
    });
}
