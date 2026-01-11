
//      Clase Tarea
//-------------------------
class Tarea {
  constructor(id, descripcion) {
    this.id = id;
    this.descripcion = descripcion;
  }

  getDescripcion() {
    return this.descripcion;
  }

  setDescripcion(nuevaDescripcion) {
    this.descripcion = nuevaDescripcion;
  }
}


//   Clase TareaManager
// -------------------------
class TareaManager {
  constructor() {
    this.tareas = this.cargarDesdeCookies(); // Para cargar las tareas al entrar, necesitamos que las cargue directamente desde el metodo de las cookies
  }

  agregarTarea(descripcion) {
    /* 
    Método agregarTarea crea una nueva tarea con un ID único el cual no es necesario pasarle ya que utiliza un metodo que la genera
    y una descripción que si le pasamos, luego la añade al array de tareas y la guarda en las cookies
    */
    const id = Date.now();
    const nuevaTarea = new Tarea(id, descripcion); // Creamos la tarea primero
    this.tareas.push(nuevaTarea); // Y luego la pasamos al array / El push es como el .add en Java normal. 
    this.guardarEnCookies();
  }

  actualizarTarea(id, descripcion) {
    /* 
    Método actualizarTarea busca con un for la tarea con el id que le pasamos 
    cuando la encuentra actualiza su descripción con el nuevo valor 
    y luego guarda el array actualizado en las cookies
    */
    for (let i = 0; i < this.tareas.length; i++) {

      const tarea = this.tareas[i]; // A la tarea del array le asigno la variable apra trabajar con ella directamente

      if (tarea.id === id) {
        tarea.setDescripcion(descripcion);
        this.guardarEnCookies();
        return;
      }

    }
  }

  eliminarTarea(id) {
    /* 
    Método eliminarTarea busca con un for la tarea con el id que le pasamos 
    cuando la encuentra la elimina del array y luego guarda el array actualizado en las cookies
    */
    for (let i = 0; i < this.tareas.length; i++) {

      const tarea = this.tareas[i];

      if (tarea.id === id) {
        this.tareas.splice(i, 1);
        // Splice elimina el elemento del array la posicion i 
        // El segundo parametro es la cantidad de elementos que elimina, en este caso uno 
        this.guardarEnCookies();
        return;
      }

    }
  }

  guardarEnCookies() {
    /* 
    Método guardarEnCookies convierte el array de tareas a JSON
    luego lo codifica para que sea seguro para las cookies (caracteres raros etc)
    y despues lo guarda en la cookie llamada tareas
    */
    const textoJSON = JSON.stringify(this.tareas);
    const textoBueno = encodeURIComponent(textoJSON);

    document.cookie = "tareas=" + textoBueno + "; path=/";
    // path=/ para que la cookie esté disponible desde cualquier lado
    // El = de tareas es necesario para asignar el valor a la cookie / El ; es para separar atributos de la cookie
  }

  cargarDesdeCookies() {
    /* 
    Método cargarDesdeCookies lee la cookie llamada tareas si no existe devuelve un array vacío
    si existe intenta decodificarla y convertirla de JSON a array
    si hay algún error devuelve también un array vacío
    */
    const cookiesTareas = document.cookie; // Lee las cookies en texto

    const cachos = cookiesTareas.split("; "); // Las separa en trozos dependiendo de los ; dentro del string

    let cookieNueva = null; // Variable para guardar la cookie que buscamos 

    // Mediante un for buscoamos la cookie que empieza por tareas=
    for (let i = 0; i < cachos.length; i++) {
      if (cachos[i].startsWith("tareas=")) {
        cookieNueva = cachos[i]; // Si la encontramos la asignamos a la variable
        break;
      }
    }

    // Si no existe la cookie devolvemos array vacío, ya que no habria datos previos
    if (cookieNueva === null) {
      return [];
    }

    // Ahora tenemos que revertir lo que hicimos en guardarEnCookies y pasar del JSON a un array normal
    // Vamos a usar try catch por si la cookie no es valida 
    try {
      const partes = cookieNueva.split("=");
      /* 
      Creamos una variable que separa la cookie en dos partes, el nombre y el valor
      Si entendemos que en el JSON se guardan como tareas=X pues usamos split para separar ese valor de "tarea"
      Por lo tanto en ese punto el valor de partes es un array con dos posiciones [0] es "tareas" y [1] es "X"
      Queremos X que es el valor de la tarea, por eso ahora vamos a crear otra variable que se quede solo con el valor de la tarea
      */
      const valorCodificado = partes[1];

      // Aqui usamos decore en vez de encode para justamente lo contrario
      const valorDecodificado = decodeURIComponent(valorCodificado);
      // Convertimos la cadena JSON a una array con .parse que es lo contrario de .stringify
      const tareasConParse = JSON.parse(valorDecodificado);

      // El JSON nos aporta unos datos que no forman un objeto tarea
      // Hay que crer una array nueva y convertir esos datos en instancias de tarea mediante un for que recorra el array antes parseado
      const tareasFinales = [];

      for (let i = 0; i < tareasConParse.length; i++) {
        const t = tareasConParse[i];
        const tareaNueva = new Tarea(t.id, t.descripcion);
        tareasFinales.push(tareaNueva);
      }

      return tareasFinales;

    } catch (error) {
      // Si la cookie no va devuelve vacio
      return [];
    }
  }

}


//   Variable Global
// -------------------------
const gestor = new TareaManager(); // Inicializamos el gestor (tareaManager) para usarlo en todo el script


//   Toast de SweetAlert
// -------------------------
const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

// Lo unico que tocamos del SweetAlert es el mensaje 
// Creamos una variable mensaje para reutilizar codigo y asi recibir un mensaje diferente segun la acción
function toastOK(mensaje) {
  Toast.fire({
    icon: "success",
    title: mensaje,
  });
}


//      Mostrar Tabla
// -------------------------
function renderizarTabla() {
  const tbody = document.getElementById("tablaTareas"); //Utilizamos el id del tbody de la tabla que creamos en HTML
  tbody.innerHTML = ""; // Limpiamos

  // Recorremos el array de tareas y creamos una fila por cada tarea
  for (let i = 0; i < gestor.tareas.length; i++) {
    const tarea = gestor.tareas[i];
    const fila = document.createElement("tr");

    // Rellenamos la fila utilizando innerHTML que nos permite poder usar etiquetas HTML dentro del string haciendo referencia a la fila creada
    fila.innerHTML =
      "<td>" + tarea.id + "</td>" +
      "<td>" + tarea.descripcion + "</td>" +
      "<td>" + // Para cada elemento en la fila creamos dos botones de Bootstrap con eventos onclick que llaman al modal
      "<button type='button' class='btn btn-warning btn-sm me-2' onclick='editarTarea(" + tarea.id + ")'>" + "Editar" + "</button>" +
      "<button type='button' class='btn btn-danger btn-sm' onclick='eliminarTarea(" + tarea.id + ")'>" + "Eliminar" + "</button>" +
      "</td>";

    tbody.appendChild(fila); // "Confirmamos" que se añada la fila
  }
}


//      Nueva tarea
// -------------------------
function abrirNuevaTarea() {
  //Limpia los campos del modal para poder añadir una nueva tarea y que no haya nada escrito
  document.getElementById("idTarea").value = "";
  document.getElementById("descripcionTarea").value = "";
}


//      Guardar tarea
// -------------------------
function guardarTarea() {
  // Obtenemos los valores de los campos del modal
  const id = document.getElementById("idTarea").value; // Value es para obtener el valor del input concreto, en este caso el id
  const descripcionInput = document.getElementById("descripcionTarea"); // De aqui obtenemos el campo, no el valor, sirve para comprobaciones
  const descripcion = descripcionInput.value.trim(); // De aqui si cogemos el valor puro

  // Validación del modal con el input de descripcion y utlizando SweerAlert 
  if (descripcion === "") {
    Swal.fire({
      icon: "error",
      title: "Campo vacío",
      text: "La descripción no puede estar vacía.",
    });
    return;
  }

  // Comprobacion para saber si la tarea es nueva o existe y habraiq ue editarla
  const esNueva = (id === "");

  if (esNueva) {
    gestor.agregarTarea(descripcion); // Si es nueva llamamos al metodo agregarTarea
  } else {
    gestor.actualizarTarea(Number(id), descripcion);
    // Si no es nueva llamamos al metodo actualizarTarea, el id lo convertimos a numero porque viene como string del input
  }

  // Cierra el modal
  const modalElemento = document.getElementById("modalTarea"); // Buscamos en el html el modal por id y lo asignamos a una variable
  const modal = bootstrap.Modal.getOrCreateInstance(modalElemento); // Creamos una instancia de bootstrap modal con el elemento del modal
  modal.hide(); // Cerramos el modal

  renderizarTabla(); // Se actualiza la tabla

  // Le envia al toast de sweetalert el mensaje dependiendo de si es nueva o editada
  if (esNueva) {
    toastOK("Tarea añadida correctamente");
  } else {
    toastOK("Tarea actualizada correctamente");
  }
}


//      Editar tarea
// -------------------------
function editarTarea(id) {

  // Buscamos la tarea por su id con un for
  var tarea = null;

  for (var i = 0; i < gestor.tareas.length; i++) {
    if (gestor.tareas[i].id === id) {
      tarea = gestor.tareas[i]; /// Asignamos la tarea encontrada a la variable
      break;
    }
  }

  // Si no se encuentra la tarea salimos
  if (tarea === null) {
    return;
  }

  // Rellenamos el formulario con los datos de la tarea
  document.getElementById("idTarea").value = tarea.id;
  document.getElementById("descripcionTarea").value = tarea.descripcion;

  // Abrimos el modal
  var modalElemento = document.getElementById("modalTarea");
  var modal = bootstrap.Modal.getOrCreateInstance(modalElemento);
  modal.show();
}


//      Eliminar tarea
// -------------------------
function eliminarTarea(id) {

  // Buscamos la tarea por su id
  var tarea = null;

  for (var i = 0; i < gestor.tareas.length; i++) {
    if (gestor.tareas[i].id === id) {
      tarea = gestor.tareas[i];
      break;
    }
  }

  // Obtenemos la descripción si existe la tarea para luego mostrarla en el SweetAlert como mensaje
  var descripcion = "";
  if (tarea !== null) {
    descripcion = tarea.descripcion;
  }

  // Mostramos el SweetAlert de confirmación
  Swal.fire({
    icon: "warning", // Añadimos un icono de warning
    title: "¿Eliminar tarea?", // Cambiamos textos
    text: descripcion
      ? `Se eliminará: "${descripcion}"` // Añadimos la descripcion como variable de antes
      : "Esta acción no se puede deshacer.",
    showCancelButton: true,
    confirmButtonText: "Eliminar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#dc3545"
  }).then((result) => {
    if (result.isConfirmed) { // Si confirmamos llamamos a eliminar tarea, actualizamos la tabla y mostramos el toast
      gestor.eliminarTarea(id);
      renderizarTabla();
      toastOK("Se ha eliminado correctamente");
    }
  });
}


//     Actualizacion 
// -------------------------
renderizarTabla();
