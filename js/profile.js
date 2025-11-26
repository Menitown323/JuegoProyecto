function getUsers() {
    return JSON.parse(localStorage.getItem("users") || "[]");
}

function getCurrentUser() {
    const email = localStorage.getItem("usuarioActual");
    if (!email) return null;

    const users = getUsers();
    return users.find(u => u.email === email) || null;
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

const user = getCurrentUser();

if (!user) {
    alert("No hay usuario activo.");
    location.href = "index.html";
}

document.getElementById("data").innerHTML = `
    <p><strong>Nombre:</strong> ${user.username}</p>
    <p><strong>Email:</strong> ${user.email}</p>
    <p><strong>Edad:</strong> ${user.edad}</p>
    <p><strong>Mejor puntaje:</strong> ${user.mejorPuntaje}</p>
    <p><strong>Total partidas:</strong> ${user.totalPartidas}</p>
`;

document.getElementById("btnHistorial").addEventListener("click", () => {
    location.href = "historial.html";
});

document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("usuarioActual");
    location.href = "index.html";
});
