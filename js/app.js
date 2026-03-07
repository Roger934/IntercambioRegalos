let participantes = [];
let exclusiones = [];
let persona1 = null;
let persona2 = null;

// ===============================
// EVENTO
// ===============================

function verificarEvento() {
  let evento = document.getElementById("evento").value;
  let input = document.getElementById("eventoPersonalizado");

  if (evento === "Otro") {
    input.style.display = "block";
  } else {
    input.style.display = "none";
  }
}

function mostrarVista(id) {
  let vistas = document.querySelectorAll(".vista");

  vistas.forEach((v) => {
    v.style.display = "none";
  });

  document.getElementById(id).style.display = "block";
}

mostrarVista("vistaEvento");

// AGREGAR PARTICIPANTE
function agregarParticipante() {
  let nombre = document.getElementById("nuevoParticipante").value.trim();

  if (nombre === "") {
    return;
  }

  // Verificar si ya existe el participante
  if (participantes.includes(nombre)) {
    Swal.fire({
      icon: "error", // Puede ser 'error', 'success', 'warning', 'info'
      title: "¡Ups!",
      text: "Ese participante ya fue agregado",
      confirmButtonColor: "#6f42c1", // Nuestro morado
    });
    return;
  }

  participantes.push(nombre);

  mostrarParticipantes();

  document.getElementById("nuevoParticipante").value = "";
}

// MOSTRAR PARTICIPANTES EN LISTA
function mostrarParticipantes() {
  let lista = document.getElementById("listaParticipantes");

  lista.innerHTML = "";

  participantes.forEach((p) => {
    let li = document.createElement("li");

    li.className = "list-group-item";

    li.textContent = p;

    li.draggable = true;

    li.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("participante", p);
    });

    lista.appendChild(li);
  });
}

// GUARDAR DATOS EN LOCALSTORAGE
// GUARDAR DATOS EN LOCALSTORAGE
function guardarDatos() {
  let organizador = document.getElementById("organizador").value.trim();
  let participa = document.getElementById("participaOrganizador").checked;
  let evento = document.getElementById("evento").value;
  let fecha = document.getElementById("fecha").value;
  let presupuesto = document.getElementById("presupuesto").value;

  // CORRECCIÓN: Si eligió "Otro", guardamos el texto que escribió
  if (evento === "Otro") {
    evento = document.getElementById("eventoPersonalizado").value.trim();
  }

  // Si el organizador participa se agrega a la lista
  if (participa && organizador !== "" && !participantes.includes(organizador)) {
    participantes.push(organizador);
  }

  let datos = {
    organizador,
    participa,
    evento,
    fecha,
    presupuesto,
    participantes,
    exclusiones, // Guardamos las exclusiones
  };

  localStorage.setItem("eventoIntercambio", JSON.stringify(datos));
  console.log("Datos guardados en LocalStorage correctamente.");
}

// MOSTRAR DATOS DESDE LOCALSTORAGE
// MOSTRAR DATOS DESDE LOCALSTORAGE
function mostrarDatos() {
  let datos = JSON.parse(localStorage.getItem("eventoIntercambio"));

  if (!datos) {
    Swal.fire({
      icon: "warning",
      title: "¡Ups!",
      text: "No hay datos guardados aún.",
      confirmButtonColor: "#6f42c1",
    });
    return;
  }

  let resultado = document.getElementById("resultado");

  // CORRECCIÓN: Preparamos la lista de exclusiones para imprimirla
  let htmlExclusiones =
    datos.exclusiones.length > 0
      ? datos.exclusiones
          .map((e) => `<li>${e.de} <b>no le regala a</b> ${e.a}</li>`)
          .join("")
      : "<li>No hay exclusiones configuradas</li>";

  // Usamos clases de Bootstrap para que se vea más profesional
  resultado.innerHTML = `
    <div class="card p-4 shadow-sm text-start h-100" style="border-radius: 15px; border-left: 5px solid var(--primary-purple);">
      <h4 style="color: var(--primary-purple);">Resumen del Evento guardado</h4>
      <hr>
      <p><b>Organizador:</b> ${datos.organizador}</p>
      <p><b>Evento:</b> ${datos.evento}</p>
      <p><b>Fecha:</b> ${datos.fecha}</p>
      <p><b>Presupuesto:</b> $${datos.presupuesto}</p>
      
      <p class="mt-3 mb-1 text-secondary"><b>Participantes:</b></p>
      <ul class="list-group mb-3">
        ${datos.participantes.map((p) => `<li class="list-group-item border-0 py-1"><i class="bi bi-person-fill text-secondary me-2"></i>${p}</li>`).join("")}
      </ul>

      <p class="mb-1 text-secondary"><b>Exclusiones:</b></p>
      <ul class="list-group">
        ${htmlExclusiones}
      </ul>
    </div>
  `;
}

function configurarDrops() {
  let drop1 = document.getElementById("dropPersona1");
  let drop2 = document.getElementById("dropPersona2");

  let drops = [drop1, drop2];

  drops.forEach((drop) => {
    // Cuando el elemento pasa por encima
    drop.addEventListener("dragover", (e) => {
      e.preventDefault();
      drop.classList.add("dragover"); // Añade el efecto visual
    });

    // Cuando el elemento sale de la caja sin soltarse
    drop.addEventListener("dragleave", () => {
      drop.classList.remove("dragover"); // Quita el efecto visual
    });

    // Cuando sueltas el elemento
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      drop.classList.remove("dragover"); // Quita el efecto visual

      let participanteArrastrado = e.dataTransfer.getData("participante");

      // Asigna a la variable correcta dependiendo de qué caja es
      if (drop.id === "dropPersona1") {
        persona1 = participanteArrastrado;
        drop.innerHTML = `<span class="badge bg-morado fs-6">${persona1}</span>`;
      } else {
        persona2 = participanteArrastrado;
        drop.innerHTML = `<span class="badge bg-morado fs-6">${persona2}</span>`;
      }
    });
  });
}

function agregarExclusionDrag() {
  if (!persona1 || !persona2) {
    Swal.fire({
      icon: "error", // Puede ser 'error', 'success', 'warning', 'info'
      title: "¡Ups!",
      text: "Debes arrastrar dos participantes",
      confirmButtonColor: "#6f42c1", // Nuestro morado
    });
    return;
  }

  if (persona1 === persona2) {
    Swal.fire({
      icon: "error",
      title: "¡Ups!",
      text: "No puedes excluirte a ti mismo",
      confirmButtonColor: "#6f42c1",
    });
    return;
  }

  let existe = exclusiones.find((e) => e.de === persona1 && e.a === persona2);

  if (existe) {
    Swal.fire({
      icon: "error",
      title: "¡Ups!",
      text: "Esa exclusión ya existe",
      confirmButtonColor: "#6f42c1",
    });
    return;
  }

  exclusiones.push({
    de: persona1,
    a: persona2,
  });

  mostrarExclusiones();
}

function mostrarExclusiones() {
  let lista = document.getElementById("listaExclusiones");

  lista.innerHTML = "";

  exclusiones.forEach((e) => {
    let li = document.createElement("li");

    li.className = "list-group-item";

    li.textContent = `${e.de} no puede darle a ${e.a}`;

    lista.appendChild(li);
  });
}

function realizarSorteo() {
  let intentos = 0;
  let resultado = null;

  // Intentar varias veces hasta encontrar una combinación válida
  while (intentos < 100 && resultado === null) {
    resultado = intentarSorteo();

    intentos++;
  }

  if (resultado === null) {
    Swal.fire({
      icon: "error",
      title: "¡Ups!",
      text: "No se pudo realizar el sorteo por las exclusiones",
      confirmButtonColor: "#6f42c1",
    });
    return;
  }

  mostrarResultadoSorteo(resultado);
}

function mostrarResultadoSorteo(resultado) {
  let contenedor = document.getElementById("resultadoSorteo");
  contenedor.innerHTML = "";

  let divRow = document.createElement("div");
  // Usamos g-2 para que haya un espacio pequeñito entre tarjetas
  divRow.className = "row g-2 mt-2";

  resultado.forEach((r) => {
    let col = document.createElement("div");
    // EL TRUCO: col-12 hace que cada tarjeta ocupe todo el ancho disponible, apilándolas hacia abajo
    col.className = "col-12";

    // Redujimos los paddings (p-2) y los tamaños de letra (fs-6 en vez de fs-5)
    col.innerHTML = `
      <div class="card shadow-sm border-0" style="border-radius: 10px; background-color: var(--bg-purple);">
        <div class="card-body d-flex align-items-center justify-content-between p-2">
          
          <div class="text-center text-truncate" style="width: 40%;">
            <span class="fw-bold fs-6 text-dark"><i class="bi bi-person text-secondary me-1"></i>${r.de}</span>
          </div>
          
          <div class="text-center d-flex flex-column align-items-center justify-content-center" style="width: 20%; color: var(--primary-purple);">
            <i class="bi bi-gift-fill fs-5"></i>
            <i class="bi bi-arrow-right"></i>
          </div>
          
          <div class="text-center text-truncate" style="width: 40%;">
            <span class="fw-bold fs-6" style="color: var(--primary-purple);"><i class="bi bi-person-heart me-1"></i>${r.a}</span>
          </div>

        </div>
      </div>
    `;
    divRow.appendChild(col);
  });

  contenedor.appendChild(divRow);
}

function intentarSorteo() {
  let disponibles = [...participantes];

  let resultado = [];

  for (let persona of participantes) {
    let posibles = disponibles.filter((destino) => {
      if (destino === persona) {
        return false;
      }

      let exclusion = exclusiones.find(
        (e) => e.de === persona && e.a === destino,
      );

      return !exclusion;
    });

    if (posibles.length === 0) {
      return null;
    }

    let elegido = posibles[Math.floor(Math.random() * posibles.length)];

    resultado.push({ de: persona, a: elegido });

    disponibles = disponibles.filter((p) => p !== elegido);
  }

  return resultado;
}

function mostrarParticipantesDrag() {
  let contenedor = document.getElementById("contenedorParticipantes");

  contenedor.innerHTML = "";

  participantes.forEach((p) => {
    let div = document.createElement("div");

    div.className = "participanteDrag";

    div.textContent = p;

    div.draggable = true;

    div.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("participante", p);
    });

    contenedor.appendChild(div);
  });
}

function mostrarConfigExclusiones() {
  document.getElementById("configExclusiones").style.display = "block";

  mostrarParticipantesDrag();
}

document.addEventListener("DOMContentLoaded", () => {
  mostrarVista("vistaPortada");

  configurarDrops();
});

// ===============================
// VALIDACIONES
// ===============================

function validarEvento() {
  let evento = document.getElementById("evento").value;
  let personalizado = document
    .getElementById("eventoPersonalizado")
    .value.trim();

  if (evento === "") {
    Swal.fire({
      icon: "warning", // Puede ser 'error', 'success', 'warning', 'info'
      title: "¡Ups!",
      text: "Por favor, selecciona un tipo de evento.",
      confirmButtonColor: "#6f42c1", // Nuestro morado
    });
    return; // Detiene la ejecución, no pasa a la siguiente vista
  }

  if (evento === "Otro" && personalizado === "") {
    Swal.fire({
      icon: "warning",
      title: "¡Ups!",
      text: "Por favor, escribe el nombre del evento personalizado.",
      confirmButtonColor: "#6f42c1",
    });
    return;
  }

  mostrarVista("vistaOrganizador");
}

function validarOrganizador() {
  let organizador = document.getElementById("organizador").value.trim();

  if (organizador === "") {
    Swal.fire({
      icon: "warning",
      title: "¡Ups!",
      text: "Por favor, ingresa el nombre del organizador.",
      confirmButtonColor: "#6f42c1",
    });
    return;
  }

  mostrarVista("vistaParticipantes");
}

function validarParticipantes() {
  let organizador = document.getElementById("organizador").value.trim();
  let participa = document.getElementById("participaOrganizador").checked;

  // Calculamos cuántos hay (sumando al organizador si es que participa y aún no está en la lista)
  let totalParticipantes = participantes.length;
  if (participa && organizador !== "" && !participantes.includes(organizador)) {
    totalParticipantes++;
  }

  // Mínimo 3 personas para un intercambio lógico
  if (totalParticipantes < 3) {
    Swal.fire({
      icon: "warning",
      title: "¡Ups!",
      text: "Se necesitan al menos 3 participantes para realizar un intercambio.",
      confirmButtonColor: "#6f42c1",
    });
    return;
  }

  mostrarVista("vistaExclusiones");
  mostrarParticipantesDrag();
}

// ===============================
// REVELAR RESULTADOS FINALES
// ===============================
function revelarTodo() {
  // 1. Ejecutar las acciones de fondo
  mostrarDatos();
  realizarSorteo();

  // 2. Mostrar la cuadrícula (grid) con las dos columnas
  document.getElementById("seccionColumnas").style.display = "flex";

  // 3. Modificar el botón para que el usuario sepa que ya se reveló
  // y evitar que genere sorteos infinitos por error.
  let btn = document.getElementById("btnRevelar");
  btn.disabled = true;
  btn.innerHTML = '¡Sorteo Revelado! <i class="bi bi-check-circle ms-2"></i>';
  btn.classList.replace("btn-primary", "btn-success");

  // Opcional: Hacer un scroll suave hacia los resultados
  document
    .getElementById("seccionColumnas")
    .scrollIntoView({ behavior: "smooth" });
}

function validarFecha() {
  let fecha = document.getElementById("fecha").value;

  if (fecha === "") {
    Swal.fire({
      icon: "warning",
      title: "¡Ups!",
      text: "Por favor, selecciona la fecha del evento.",
      confirmButtonColor: "#6f42c1",
    });
    return;
  }

  mostrarVista("vistaPresupuesto");
}

function manejarPresupuesto() {
  let opciones = document.getElementsByName("opcionPresupuesto");
  let inputPresupuesto = document.getElementById("presupuesto");
  let valorSeleccionado = "";

  // Buscamos cuál botón presionaron
  for (let op of opciones) {
    if (op.checked) {
      valorSeleccionado = op.value;
      break;
    }
  }

  // Si elige otro, mostramos el input de texto
  if (valorSeleccionado === "Otro") {
    inputPresupuesto.style.display = "block";
    inputPresupuesto.value = ""; // Limpiamos por si había algo antes
    inputPresupuesto.focus();
  } else {
    // Si elige una cantidad fija, ocultamos el input y le asignamos el valor
    inputPresupuesto.style.display = "none";
    inputPresupuesto.value = valorSeleccionado;
  }
}

function validarPresupuestoYGuardar() {
  let presupuesto = document.getElementById("presupuesto").value.trim();

  if (presupuesto === "" || isNaN(presupuesto) || Number(presupuesto) <= 0) {
    Swal.fire({
      icon: "warning",
      title: "¡Ups!",
      text: "Por favor, ingresa un presupuesto válido (mayor a 0).",
      confirmButtonColor: "#6f42c1",
    });
    return;
  }

  // Si todo está bien, guardamos los datos y pasamos a los resultados
  guardarDatos();
  mostrarVista("vistaResultados");
}
