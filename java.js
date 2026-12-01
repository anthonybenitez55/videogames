const productos = {
    "ps5-console": { nombre: "PlayStation 5", precio: 13999 },
    "xbox-series-x": { nombre: "Xbox Series X", precio: 12999 },
    "juego-3": { nombre: "Grand Theft Auto VI", precio: 1299 },
    spiderman: { nombre: "Spider-Man: Miles Morales", precio: 1299 },
    "switch-2": { nombre: "Nintendo Switch 2", precio: 13999 },
    "juego-6": { nombre: "Battlefield 6", precio: 1299 },
    "cod-cold-war": { nombre: "Call of Duty: Black Ops Cold War", precio: 1099 },
    "halo-infinite": { nombre: "Halo Infinite", precio: 1399 },
    "forza-horizon-5": { nombre: "EA SPORTS FC™ 26", precio: 1399 },
    "gran-turismo-7": { nombre: "Forza Horizon 5", precio: 1399 },
    "mario-kart": { nombre: "Gran Turismo 7", precio: 1499 },
    "juego-12": { nombre: "Mario Kart 8 Deluxe", precio: 1299 }
};

const claveCarrito = "aebm-carrito";

function leerCarrito() {
    const guardado = localStorage.getItem(claveCarrito);
    if (!guardado) {
        return {};
    }

    const carrito = JSON.parse(guardado);
    if (!carrito || typeof carrito !== "object" || Array.isArray(carrito)) {
        return {};
    }

    return carrito;
}

function guardarCarrito(carrito) {
    localStorage.setItem(claveCarrito, JSON.stringify(carrito));
}

function actualizarCarrito(productoId, cambio) {
    const carrito = leerCarrito();
    const cantidad = Number(carrito[productoId] || 0) + cambio;

    if (cantidad <= 0) {
        delete carrito[productoId];
    } else if (cantidad <= 10) {
        carrito[productoId] = cantidad;
    }

    guardarCarrito(carrito);
    mostrarCarrito();
}

function mostrarCarrito() {
    const lista = document.getElementById("carrito-lista");
    if (!lista) {
        return;
    }

    const carrito = leerCarrito();
    lista.replaceChildren();
    let subtotal = 0;
    let cantidadTotal = 0;

    Object.keys(carrito).forEach(function (productoId) {
        const producto = productos[productoId];
        const cantidad = Number(carrito[productoId]);
        if (!producto || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 10) {
            return;
        }

        subtotal += producto.precio * cantidad;
        cantidadTotal += cantidad;

        const fila = document.createElement("article");
        fila.className = "carrito-item";

        const descripcion = document.createElement("div");
        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;
        const precio = document.createElement("p");
        precio.textContent = `$${producto.precio.toLocaleString("es-MX")} por artículo`;
        descripcion.append(nombre, precio);

        const controles = document.createElement("div");
        controles.className = "carrito-controles";
        const menos = document.createElement("button");
        menos.type = "button";
        menos.textContent = "−";
        menos.setAttribute("aria-label", `Quitar una unidad de ${producto.nombre}`);
        menos.addEventListener("click", function () {
            actualizarCarrito(productoId, -1);
        });
        const unidades = document.createElement("span");
        unidades.textContent = `Cantidad: ${cantidad}`;
        const mas = document.createElement("button");
        mas.type = "button";
        mas.textContent = "+";
        mas.setAttribute("aria-label", `Agregar una unidad de ${producto.nombre}`);
        mas.disabled = cantidad >= 10;
        mas.addEventListener("click", function () {
            actualizarCarrito(productoId, 1);
        });
        controles.append(menos, unidades, mas);

        const totalProducto = document.createElement("strong");
        totalProducto.textContent = `$${(producto.precio * cantidad).toLocaleString("es-MX")}`;
        fila.append(descripcion, controles, totalProducto);
        lista.append(fila);
    });

    const resumen = document.getElementById("resultado");
    const vacio = document.getElementById("carrito-vacio");
    const descuento = subtotal >= 3000 ? 15 : subtotal >= 2000 ? 10 : subtotal >= 1000 ? 5 : 0;
    const ahorro = subtotal * descuento / 100;

    if (cantidadTotal === 0) {
        vacio.hidden = false;
        resumen.hidden = true;
        document.getElementById("formulario-compra").hidden = true;
        document.getElementById("checkout-form").reset();
        document.getElementById("checkout-error").textContent = "";
        return;
    }

    vacio.hidden = true;
    resumen.hidden = false;
    document.getElementById("cantidad-total").textContent = String(cantidadTotal);
    document.getElementById("subtotal").textContent = `$${subtotal.toLocaleString("es-MX")}`;
    document.getElementById("descuento").textContent = `${descuento}%`;
    document.getElementById("ahorro").textContent = `$${ahorro.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById("total").textContent = `$${(subtotal - ahorro).toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById("mensaje-descuento").textContent = descuento
        ? `¡Tu compra tiene un descuento del ${descuento}%.`
        : "Tu compra todavía no tiene descuento.";
}

document.querySelectorAll("[data-add-to-cart]").forEach(function (boton) {
    boton.addEventListener("click", function () {
        const productoId = boton.dataset.productId;
        if (!productos[productoId]) {
            return;
        }

        const carrito = leerCarrito();
        const cantidad = Number(carrito[productoId] || 0);
        if (cantidad < 10) {
            carrito[productoId] = cantidad + 1;
            guardarCarrito(carrito);
            mostrarCarrito();
            boton.textContent = "Agregado";
            window.setTimeout(function () {
                boton.textContent = "Agregar al carrito";
            }, 1200);
        } else {
            window.location.href = "comprarenlinea.html";
        }
    });
});

const vaciarCarrito = document.getElementById("vaciar-carrito");
if (vaciarCarrito) {
    vaciarCarrito.addEventListener("click", function () {
        guardarCarrito({});
        mostrarCarrito();
    });
}

const formularioCompra = document.getElementById("formulario-compra");
const iniciarCompra = document.getElementById("iniciar-compra");
const checkoutForm = document.getElementById("checkout-form");
const checkoutError = document.getElementById("checkout-error");
const compraFinalizada = document.getElementById("compra-finalizada");

iniciarCompra.addEventListener("click", function () {
    formularioCompra.hidden = false;
    formularioCompra.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("cancelar-compra").addEventListener("click", function () {
    formularioCompra.hidden = true;
    checkoutForm.reset();
    checkoutError.textContent = "";
});

checkoutForm.addEventListener("submit", function (evento) {
    evento.preventDefault();

    if (Number(document.getElementById("cantidad-total").textContent) < 1) {
        checkoutError.textContent = "Agrega productos al carrito antes de confirmar la compra.";
        return;
    }

    guardarCarrito({});
    checkoutForm.reset();
    checkoutError.textContent = "";
    formularioCompra.hidden = true;
    compraFinalizada.hidden = false;
    mostrarCarrito();
    compraFinalizada.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("seguir-comprando").addEventListener("click", function () {
    compraFinalizada.hidden = true;
    document.getElementById("catalogo-titulo").scrollIntoView({ behavior: "smooth", block: "start" });
});

mostrarCarrito();
