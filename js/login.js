function getUsers() {
    return JSON.parse(localStorage.getItem("users") || "[]");
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

if (document.getElementById("registerForm")) {
    document.getElementById("registerForm").addEventListener("submit", e => {
        e.preventDefault();

        const username = document.getElementById("username").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;
        const edad = document.getElementById("edad").value;

        const users = getUsers();

        if (users.find(u => u.email === email)) {
            alert("Este correo ya está registrado.");
            return;
        }

        users.push({
            username,
            email,
            password,
            edad,
            partidas: [],
            mejorPuntaje: 0,
            totalPartidas: 0
        });

        saveUsers(users);

        alert("Registrado con éxito");
        location.href = "index.html";
    });
}

if (document.getElementById("loginForm")) {
    document.getElementById("loginForm").addEventListener("submit", e => {
        e.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            alert("Credenciales incorrectas.");
            return;
        }

        localStorage.setItem("usuarioActual", user.email);
        location.href = "perfil.html";
    });
}

