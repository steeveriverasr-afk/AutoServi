
// CONSULTAR VEHÍCULOS

function consultarVehiculo(nombre, anio, precio, imagen, descripcion) {

    document.getElementById("nombreModal").textContent = nombre;

    document.getElementById("anioModal").textContent =
        "Año: " + anio;

    document.getElementById("precioModal").textContent =
        "Precio: $" + precio;

    document.getElementById("imagenModal").src = imagen;

    document.getElementById("descripcionModal").textContent =
        descripcion;

    document.getElementById("modalVehiculo").style.display = "flex";
}

function cerrarModal() {
    document.getElementById("modalVehiculo").style.display = "none";
}

// OBTENER Y GUARDAR SOLICITUDES

function obtenerSolicitudes() {

    return JSON.parse(
        localStorage.getItem("solicitudesAutoServi")
    ) || [];
}

function guardarSolicitudes(solicitudes) {

    localStorage.setItem(
        "solicitudesAutoServi",
        JSON.stringify(solicitudes)
    );
}

// MOSTRAR SOLICITUDES AL ADMINISTRADOR

function mostrarSolicitudes() {

    let solicitudes = obtenerSolicitudes();

    let tabla = document.getElementById("tablaSolicitudes");

    if (!tabla) return;

    tabla.innerHTML = "";

    if (solicitudes.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="7">
                    No hay solicitudes registradas.
                </td>
            </tr>
        `;

        return;
    }

    solicitudes.forEach((solicitud, indice) => {

        let fila = document.createElement("tr");

        let datos = [
            solicitud.nombre,
            solicitud.telefono,
            solicitud.vehiculo,
            solicitud.tipo,
            solicitud.fecha
        ];

        datos.forEach(dato => {

            let celda = document.createElement("td");

            celda.textContent = dato;

            fila.appendChild(celda);
        });

        // ESTADO

        let celdaEstado = document.createElement("td");

        let selector = document.createElement("select");

        ["Pendiente", "En proceso", "Finalizado"].forEach(estado => {

            let opcion = document.createElement("option");

            opcion.value = estado;
            opcion.textContent = estado;

            selector.appendChild(opcion);
        });

        selector.value = solicitud.estado || "Pendiente";

        selector.addEventListener("change", function() {

            let registros = obtenerSolicitudes();

            registros[indice].estado = this.value;

            guardarSolicitudes(registros);

            actualizarResumen();

            mostrarSolicitudesCliente();
        });

        celdaEstado.appendChild(selector);

        fila.appendChild(celdaEstado);


        // BOTÓN VER DETALLE

        let celdaDetalle = document.createElement("td");

        let botonDetalle = document.createElement("button");

        botonDetalle.textContent = "Ver detalle";

        botonDetalle.addEventListener("click", function() {

            alert(
                "DETALLE DEL MANTENIMIENTO\n\n" +
                "Cliente: " + solicitud.nombre + "\n" +
                "Teléfono: " + solicitud.telefono + "\n" +
                "Vehículo: " + solicitud.vehiculo + "\n" +
                "Servicio: " + solicitud.tipo + "\n" +
                "Fecha: " + solicitud.fecha + "\n" +
                "Descripción: " +
                (solicitud.descripcion || "Sin descripción") + "\n" +
                "Estado: " + (solicitud.estado || "Pendiente")
            );
        });

        celdaDetalle.appendChild(botonDetalle);

        fila.appendChild(celdaDetalle);

        tabla.appendChild(fila);
    });
}

// ACTUALIZAR CONTADORES

function actualizarResumen() {

    let solicitudes = obtenerSolicitudes();

    let pendientes = solicitudes.filter(
        s => (s.estado || "Pendiente") === "Pendiente"
    ).length;

    let finalizados = solicitudes.filter(
        s => s.estado === "Finalizado"
    ).length;

    let total = document.getElementById("totalSolicitudes");
    let totalPendientes = document.getElementById("totalPendientes");
    let totalFinalizados = document.getElementById("totalFinalizados");

    if (total) total.textContent = solicitudes.length;

    if (totalPendientes) totalPendientes.textContent = pendientes;

    if (totalFinalizados) totalFinalizados.textContent = finalizados;
}

// MOSTRAR SOLICITUDES DEL CLIENTE

function mostrarSolicitudesCliente() {

    let correo = localStorage.getItem("correoActivo");

    let solicitudes = obtenerSolicitudes();

    let tabla = document.getElementById("tablaCliente");

    if (!tabla) return;

    tabla.innerHTML = "";

    let misSolicitudes = solicitudes.filter(
        solicitud => solicitud.correo === correo
    );

    if (misSolicitudes.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="4">
                    No tienes solicitudes registradas.
                </td>
            </tr>
        `;

        return;
    }

    misSolicitudes.forEach(solicitud => {

        let fila = document.createElement("tr");

        let datos = [
            solicitud.vehiculo,
            solicitud.tipo,
            solicitud.fecha,
            solicitud.estado || "Pendiente"
        ];

        datos.forEach(dato => {

            let celda = document.createElement("td");

            celda.textContent = dato;

            fila.appendChild(celda);
        });

        tabla.appendChild(fila);
    });
}

// REGISTRAR SOLICITUD DE MANTENIMIENTO

let formulario = document.getElementById("formulario-mantenimiento");

if (formulario) {

    formulario.addEventListener("submit", function(event) {

        event.preventDefault();

        let nombre = document.getElementById("nombre").value;
        let telefono = document.getElementById("telefono").value;
        let vehiculo = document.getElementById("vehiculo").value;
        let tipo = document.getElementById("tipo").value;
        let fecha = document.getElementById("fecha").value;
        let descripcion = document.getElementById("descripcion").value;

        let correo = localStorage.getItem("correoActivo");

        if (!correo) {
            alert("Debes iniciar sesión para registrar una solicitud.");
            return;
        }

        let solicitudes = obtenerSolicitudes();

        let nuevaSolicitud = {

            nombre: nombre,
            telefono: telefono,
            vehiculo: vehiculo,
            tipo: tipo,
            fecha: fecha,
            descripcion: descripcion,
            correo: correo,
            estado: "Pendiente"
        };

        solicitudes.push(nuevaSolicitud);

        guardarSolicitudes(solicitudes);

        alert("¡Solicitud registrada correctamente!");

        this.reset();

        mostrarSolicitudes();
        mostrarSolicitudesCliente();
        actualizarResumen();

    });
}

// INICIO DE SESIÓN AUTOSERVI

let formularioLogin = document.getElementById("form-login");

if (formularioLogin) {

    formularioLogin.addEventListener("submit", function(event) {

        event.preventDefault();

        let correo = document.getElementById("correo-login").value;
        let clave = document.getElementById("clave-login").value;

        let mensaje = document.getElementById("mensaje-login");

        if (correo === "admin@autoservi.com" && clave === "1234") {

            localStorage.setItem("usuarioActivo", "Administrador");

            localStorage.setItem("correoActivo", correo);

            document.getElementById("administracion").style.display = "block";

            document.getElementById("menu-administracion").style.display = "block";

            mensaje.textContent = "Bienvenido, Administrador";

            alert("Acceso correcto. Rol: Administrador");

            mostrarSolicitudes();
            actualizarResumen();

        }

        else if (correo === "cliente@autoservi.com" && clave === "1234") {

            localStorage.setItem("usuarioActivo", "Cliente");

            localStorage.setItem("correoActivo", correo);

            document.getElementById("panel-cliente").style.display = "block";

            document.getElementById("administracion").style.display = "none";

            document.getElementById("menu-administracion").style.display = "none";

            mensaje.textContent = "Bienvenido, Cliente";

            alert("Acceso correcto. Rol: Cliente");

            mostrarSolicitudesCliente();

        }

        else {

            mensaje.textContent = "Correo o contraseña incorrectos";
        }

    });
}

// CARGAR INFORMACIÓN AL ABRIR LA PÁGINA

document.addEventListener("DOMContentLoaded", function() {

    mostrarSolicitudes();
    actualizarResumen();

    if (localStorage.getItem("usuarioActivo") === "Cliente") {
        mostrarSolicitudesCliente();
    }

});
