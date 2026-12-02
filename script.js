let listaProductos = [
    {id:"airmax", nombre:"Nike Air Max", precio:120000, stock:5},
    {id:"campus", nombre:"Adidas Campus", precio:100000, stock:4},
    {id:"dunk", nombre:"Nike Dunk Low", precio:110000, stock:6},
    {id:"forum", nombre:"Adidas Forum", precio:115000, stock:3}
];

let listaCarrito = JSON.parse(localStorage.getItem("listaCarrito")) || [];
let listaCompras = []; //lista vacia
let stockGuardado = JSON.parse(sessionStorage.getItem("stockProductos"));

if (stockGuardado && stockGuardado.length === listaProductos.length) {
    for (let i = 0; i < listaProductos.length; i++) {
        listaProductos[i].stock = stockGuardado[i];
    }
}


function agregarAlCarrito(id) {
    let producto = null;

    for (let i = 0; i < listaProductos.length; i++) {
        if (listaProductos[i].id === id) {
            producto = listaProductos[i];
            alert("PRODUCTO AGREGADO");
        }
    }

    if (producto === null || producto.stock <= 0) {
        alert("NO HAY STOCK DISPONIBLE");
        return;
    }

    let encontrado = false;

    for (let i = 0; i < listaCarrito.length; i++) {
        if (listaCarrito[i].id === id) {
            listaCarrito[i].cantidad++;
            encontrado = true;
        }
    }

    if (!encontrado) {
        listaCarrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1
        });
    }

    producto.stock--;
    guardarDatos();
    actualizarStock();
    actualizarContador();
}

function guardarDatos() {
    let stock = [];

    for (let i = 0; i < listaProductos.length; i++) {
        stock.push(listaProductos[i].stock);
    }

    localStorage.setItem("listaCarrito", JSON.stringify(listaCarrito));
    sessionStorage.setItem("stockProductos", JSON.stringify(stock));
}

function actualizarStock() {
    for (let i = 0; i < listaProductos.length; i++) {
        let elemento = document.getElementById("stock-" + listaProductos[i].id);

        if (elemento) {
            elemento.innerHTML = listaProductos[i].stock;
        }
    }
}

function actualizarContador() {
    let contador = 0;
s
    for (let i = 0; i < listaCarrito.length; i++) {
        contador += listaCarrito[i].cantidad;
    }

    let elemento = document.getElementById("contador-carrito");

    if (elemento) {
        elemento.innerHTML = contador;
    }
}

function mostrarCarrito() {
    let contenedor = document.getElementById("productos-carrito");
    let totalElemento = document.getElementById("total-carrito");
    let total = 0;

    if (!contenedor) return;

    contenedor.innerHTML = "";

    for (let i = 0; i < listaCarrito.length; i++) {
        let producto = listaCarrito[i];
        let subtotal = producto.precio * producto.cantidad;

        total += subtotal;

        contenedor.innerHTML +=
            "<div class='item-carrito'>" +
            "<h3>" + escaparHTML(producto.nombre) + "</h3>" +
            "<p>Precio: $" + producto.precio + "</p>" +
            "<p>Cantidad: " + producto.cantidad + "</p>" +
            "<p>Subtotal: $" + subtotal + "</p>" +
            "</div>";
    }

    if (listaCarrito.length === 0) {
        contenedor.innerHTML = "<p>EL CARRITO ESTÁ VACÍO</p>";
    }

    if (totalElemento) {
        totalElemento.innerHTML = "$" + total;
    }
}

function eliminarProducto(indice) {
    if (!listaCarrito[indice]) return;

    for (let i = 0; i < listaProductos.length; i++) {
        if (listaProductos[i].id === listaCarrito[indice].id) {
            listaProductos[i].stock += listaCarrito[indice].cantidad;
        }
    }

    listaCarrito.splice(indice, 1);

    guardarDatos();
    mostrarCarrito();
    actualizarStock();
    actualizarContador();
}

function vaciarCarrito() {
    for (let i = 0; i < listaCarrito.length; i++) {
        for (let j = 0; j < listaProductos.length; j++) {
            if (listaProductos[j].id === listaCarrito[i].id) {
                listaProductos[j].stock += listaCarrito[i].cantidad;
            }
        }
    }

    listaCarrito = [];

    guardarDatos();
    mostrarCarrito();
    actualizarStock();
    actualizarContador();

    let formulario = document.getElementById("seccion-formulario");
    let confirmacion = document.getElementById("confirmacion");

    if (formulario) {
        formulario.style.display = "none";
        }

    if (confirmacion) {
        confirmacion.innerHTML = "";
    }
}


function mostrarFormulario() {
    if (listaCarrito.length === 0) {
        alert("EL CARRITO ESTÁ VACÍO");
        return;
    }

    document.getElementById("seccion-formulario").style.display = "block";
}

function finalizarCompra(event) {
    event.preventDefault();

    let nombre = document.getElementById("nombre").value.trim();
    let apellido = document.getElementById("apellido").value.trim();
    let direccion = document.getElementById("direccion").value.trim();
    let codigoPostal = document.getElementById("codigo-postal").value.trim();
    let pago = document.getElementById("pago").value;

    if (nombre === "" || apellido === "" || direccion === "" ||
        codigoPostal === "" || pago === "") {
        alert("COMPLETÁ TODOS LOS CAMPOS");
        return;
    }

    if (listaCarrito.length === 0) {
        alert("EL CARRITO ESTÁ VACÍO");
        return;
    }

    let productosComprados = [];
    let total = 0;

    for (let i = 0; i < listaCarrito.length; i++) {
        let producto = listaCarrito[i];

        productosComprados.push({
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: producto.cantidad
        });

        total += producto.precio * producto.cantidad;
    }

    let compra = {
        nombre: nombre,
        apellido: apellido,
        direccion: direccion,
        codigoPostal: codigoPostal,
        pago: pago,
        productos: productosComprados,
        total: total
    };

    listaCompras.push(compra);
    listaCarrito = [];

    guardarDatos();
    mostrarCarrito();
    mostrarCompras();
    actualizarContador();

    document.getElementById("seccion-formulario").style.display = "none";
    document.getElementById("confirmacion").innerHTML = "<h2>¡COMPRA ACEPTADA!</h2>";

    document.getElementById("formulario-compra").reset();
}

function mostrarCompras() {
    let contenedor = document.getElementById("resultados-compras");

    if (!contenedor) return;

    contenedor.innerHTML = "";

    for (let i = 0; i < listaCompras.length; i++) {
        let compra = listaCompras[i];

        contenedor.innerHTML +=
            "<div class='compra'>" +
            "<h3>Compra " + (i + 1) + "</h3>" +
            "<p>Cliente: " + escaparHTML(compra.nombre) + " " +
            escaparHTML(compra.apellido) + "</p>" +
            "<p>Dirección: " + escaparHTML(compra.direccion) + "</p>" +
            "<p>Código postal: " + escaparHTML(compra.codigoPostal) + "</p>" +
            "<p>Medio de pago: " + escaparHTML(compra.pago) + "</p>" ;

            for (let j = 0; j < compra.productos.length; j++) {
                let producto = compra.productos[j];

                contenedor.innerHTML +=
                    "<p>" + escaparHTML(producto.nombre) +
                    " - Cantidad: " + producto.cantidad +
                    " - $" + producto.precio * producto.cantidad + "</p>";
            }

        contenedor.innerHTML +=
            "<h3>Total: $" + compra.total + "</h3>" +
            "</div>";
    }
}
function escaparHTML(texto) {
    return String(texto).replace(/[&<>"']/g, function(caracter) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[caracter];
    });
}

mostrarCarrito();
mostrarCompras();
actualizarStock();
actualizarContador();
