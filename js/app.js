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
    alert("Ese participante ya fue agregado");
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
function guardarDatos() {
  let organizador = document.getElementById("organizador").value;

  let participa = document.getElementById("participaOrganizador").checked;

  let evento = document.getElementById("evento").value;

  let fecha = document.getElementById("fecha").value;

  let presupuesto = document.getElementById("presupuesto").value;

  // Si el organizador participa se agrega a la lista
  if (
    participa &&
    organizador.trim() !== "" &&
    !participantes.includes(organizador)
  ) {
    participantes.push(organizador);
  }

  let datos = {
    organizador,
    participa,
    evento,
    fecha,
    presupuesto,
    participantes,
    exclusiones,
  };

  localStorage.setItem("eventoIntercambio", JSON.stringify(datos));

  alert("Datos guardados");
}

// MOSTRAR DATOS DESDE LOCALSTORAGE
function mostrarDatos() {
  let datos = JSON.parse(localStorage.getItem("eventoIntercambio"));

  if (!datos) {
    return;
  }

  let resultado = document.getElementById("resultado");

  resultado.innerHTML = `

<p><b>Organizador:</b> ${datos.organizador}</p>

<p><b>Evento:</b> ${datos.evento}</p>

<p><b>Fecha:</b> ${datos.fecha}</p>

<p><b>Presupuesto:</b> $${datos.presupuesto}</p>

<p><b>Participantes:</b></p>

<ul>
${datos.participantes.map((p) => `<li>${p}</li>`).join("")}
</ul>

`;
}

function configurarDrops() {
  let drop1 = document.getElementById("dropPersona1");
  let drop2 = document.getElementById("dropPersona2");

  drop1.addEventListener("dragover", (e) => e.preventDefault());
  drop2.addEventListener("dragover", (e) => e.preventDefault());

  drop1.addEventListener("drop", (e) => {
    e.preventDefault();

    persona1 = e.dataTransfer.getData("participante");

    drop1.innerHTML = persona1;
  });

  drop2.addEventListener("drop", (e) => {
    e.preventDefault();

    persona2 = e.dataTransfer.getData("participante");

    drop2.innerHTML = persona2;
  });
}

function agregarExclusionDrag() {
  if (!persona1 || !persona2) {
    alert("Debes arrastrar dos participantes");
    return;
  }

  if (persona1 === persona2) {
    alert("No puede excluirse a sí mismo");
    return;
  }

  let existe = exclusiones.find((e) => e.de === persona1 && e.a === persona2);

  if (existe) {
    alert("Esa exclusión ya existe");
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
    alert("No se pudo realizar el sorteo por las exclusiones");
    return;
  }

  mostrarResultadoSorteo(resultado);
}

function mostrarResultadoSorteo(resultado) {
  let contenedor = document.getElementById("resultadoSorteo");

  contenedor.innerHTML = "";

  resultado.forEach((r) => {
    let p = document.createElement("p");

    p.textContent = `${r.de} → le regala a → ${r.a}`;

    contenedor.appendChild(p);
  });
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
