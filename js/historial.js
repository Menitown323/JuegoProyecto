function getUsers() {
    return JSON.parse(localStorage.getItem("users") || "[]");
}

function getCurrentUser() {
    const email = localStorage.getItem("usuarioActual");
    if (!email) return null;

    const users = getUsers();
    return users.find(u => u.email === email) || null;
}

const user = getCurrentUser();

if (!user) {
    alert("No hay usuario activo.");
    location.href = "index.html";
}

// Asegurarse de que exista array partidas
if (!Array.isArray(user.partidas)) user.partidas = [];

const tabla = document.getElementById("tablaHistorial");

// limpiar filas existentes (excepto encabezado)
while (tabla.rows.length > 1) tabla.deleteRow(1);

user.partidas.forEach(p => {
    const row = tabla.insertRow();
    // usar valores seguros y mostrar '-' si falta algo
    const fecha = p.fecha || "-";
    const puntuacion = (p.puntuacion !== undefined) ? p.puntuacion : (p.puntaje !== undefined ? p.puntaje : "-");
    const nivel = (p.nivel !== undefined) ? p.nivel : "-";

    row.innerHTML = `
        <td>${fecha}</td>
        <td>${puntuacion}</td>
        <td>${nivel}</td>
    `;
});

function volver() {
    location.href = "perfil.html";
}
