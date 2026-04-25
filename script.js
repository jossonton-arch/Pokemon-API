const resultado = document.getElementById("resultado");
const estado = document.getElementById("estado");
const busqueda = document.getElementById("busqueda");
const filtros = document.getElementById("filtros");
const resumen = document.getElementById("resumen");

let pokemones = [];
let tipoActivo = "all";

const tiposInfo = {
    all: { label: "Todos", color: "#ffcb05" },
    normal: { label: "Normal", color: "#b8b8aa" },
    fire: { label: "Fuego", color: "#ff7b4a" },
    water: { label: "Agua", color: "#4ba3ff" },
    electric: { label: "Eléctrico", color: "#ffd84d" },
    grass: { label: "Planta", color: "#64d368" },
    ice: { label: "Hielo", color: "#7fe7ff" },
    fighting: { label: "Lucha", color: "#c44d61" },
    poison: { label: "Veneno", color: "#b35bd6" },
    ground: { label: "Tierra", color: "#d8b35f" },
    flying: { label: "Volador", color: "#8ca8ff" },
    psychic: { label: "Psíquico", color: "#ff6fa5" },
    bug: { label: "Bicho", color: "#a9c93f" },
    rock: { label: "Roca", color: "#c7b78b" },
    ghost: { label: "Fantasma", color: "#7a6de0" },
    dragon: { label: "Dragón", color: "#6f8cff" },
    dark: { label: "Siniestro", color: "#6b5b4d" },
    steel: { label: "Acero", color: "#98a7c6" },
    fairy: { label: "Hada", color: "#f5a6d8" }
};

function capitalizar(texto) {
    return texto
        .replace(/-/g, " ")
        .replace(/\b\w/g, (letra) => letra.toUpperCase());
}

function infoTipo(tipo) {
    return tiposInfo[tipo] || { label: capitalizar(tipo), color: "#94a3b8" };
}

function hexARgba(hex, alpha) {
    let limpio = hex.replace("#", "");

    if (limpio.length === 3) {
        limpio = limpio.split("").map((c) => c + c).join("");
    }

    const numero = parseInt(limpio, 16);
    const r = (numero >> 16) & 255;
    const g = (numero >> 8) & 255;
    const b = numero & 255;

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function obtenerSprite(pokemon) {
    return (
        pokemon.sprites.other["official-artwork"].front_default ||
        pokemon.sprites.front_default ||
        ""
    );
}

function obtenerStat(pokemon, nombre) {
    return pokemon.stats.find((item) => item.stat.name === nombre)?.base_stat ?? "--";
}

function mostrarEstado(texto, esError = false) {
    estado.textContent = texto;
    estado.className = `status-panel${esError ? " is-error" : ""}`;
}

function ocultarEstado() {
    estado.className = "status-panel is-hidden";
}

function crearCard(pokemon) {
    const tipoPrincipal = pokemon.types[0].type.name;
    const tipoMainInfo = infoTipo(tipoPrincipal);
    const color = tipoMainInfo.color;
    const colorSuave = hexARgba(color, 0.22);

    const tiposHTML = pokemon.types
        .map(({ type }) => {
            const tipo = infoTipo(type.name);

            return `
                <span
                    class="type-chip"
                    style="background:${hexARgba(tipo.color, 0.16)}; border-color:${hexARgba(tipo.color, 0.45)};"
                >
                    ${tipo.label}
                </span>
            `;
        })
        .join("");

    const habilidad = pokemon.abilities[0]?.ability?.name
        ? capitalizar(pokemon.abilities[0].ability.name)
        : "Sin dato";

    return `
        <div class="col-12 col-md-6 col-lg-4 col-xxl-3">
            <article class="pokemon-card" style="--accent:${color}; --accent-soft:${colorSuave};">
                <div class="pokemon-card__shine"></div>

                <div class="pokemon-card__inner">
                    <div class="pokemon-card__top">
                        <span class="pokemon-number">#${String(pokemon.id).padStart(3, "0")}</span>
                        <span class="main-type-pill">${tipoMainInfo.label}</span>
                    </div>

                    <div class="pokemon-art">
                        <img src="${obtenerSprite(pokemon)}" alt="${capitalizar(pokemon.name)}" loading="lazy">
                    </div>

                    <h2 class="pokemon-name">${capitalizar(pokemon.name)}</h2>

                    <div class="meta-line">
                        ${tiposHTML}
                    </div>

                    <div class="info-row">
                        <span>Altura: ${(pokemon.height / 10).toFixed(1)} m</span>
                        <span>Peso: ${(pokemon.weight / 10).toFixed(1)} kg</span>
                    </div>

                    <div class="info-row">
                        <span>Habilidad: ${habilidad}</span>
                    </div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-label">HP</span>
                            <strong class="stat-value">${obtenerStat(pokemon, "hp")}</strong>
                        </div>

                        <div class="stat-box">
                            <span class="stat-label">ATQ</span>
                            <strong class="stat-value">${obtenerStat(pokemon, "attack")}</strong>
                        </div>

                        <div class="stat-box">
                            <span class="stat-label">VEL</span>
                            <strong class="stat-value">${obtenerStat(pokemon, "speed")}</strong>
                        </div>
                    </div>
                </div>
            </article>
        </div>
    `;
}

function renderizarPokemones(lista) {
    if (!lista.length) {
        resultado.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <h3>No encontré pokémon con ese filtro</h3>
                    <p>Prueba con otro nombre o con otro tipo.</p>
                </div>
            </div>
        `;
        return;
    }

    resultado.innerHTML = lista.map(crearCard).join("");
}

function renderizarFiltros() {
    const tiposUnicos = [...new Set(
        pokemones.flatMap((pokemon) => pokemon.types.map((item) => item.type.name))
    )];

    const listaTipos = ["all", ...tiposUnicos];

    filtros.innerHTML = listaTipos
        .map((tipo) => {
            const info = infoTipo(tipo);
            const activa = tipoActivo === tipo ? "active" : "";

            return `
                <button
                    type="button"
                    class="filter-btn ${activa}"
                    data-type="${tipo}"
                    style="--filter-color:${info.color}; --filter-soft:${hexARgba(info.color, 0.22)};"
                >
                    ${info.label}
                </button>
            `;
        })
        .join("");

    filtros.querySelectorAll(".filter-btn").forEach((boton) => {
        boton.addEventListener("click", () => {
            tipoActivo = boton.dataset.type;
            renderizarFiltros();
            aplicarFiltros();
        });
    });
}

function aplicarFiltros() {
    const texto = busqueda.value.trim().toLowerCase();

    const filtrados = pokemones.filter((pokemon) => {
        const coincideTexto =
            pokemon.name.includes(texto) ||
            pokemon.types.some((item) =>
                infoTipo(item.type.name).label.toLowerCase().includes(texto)
            );

        const coincideTipo =
            tipoActivo === "all" ||
            pokemon.types.some((item) => item.type.name === tipoActivo);

        return coincideTexto && coincideTipo;
    });

    resumen.textContent = `${filtrados.length} Pokémon`;
    renderizarPokemones(filtrados);
}

async function obtenerDatos() {
    mostrarEstado("Cargando pokémon...");

    try {
        const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1025");

        if (!response.ok) {
            throw new Error("No se pudo cargar la lista principal");
        }

        const lista = await response.json();

        const promesas = lista.results.map(async (pokemon) => {
            const res = await fetch(pokemon.url);

            if (!res.ok) {
                throw new Error(`No se pudo cargar ${pokemon.name}`);
            }

            return res.json();
        });

        pokemones = await Promise.all(promesas);
        pokemones.sort((a, b) => a.id - b.id);

        renderizarFiltros();
        aplicarFiltros();
        ocultarEstado();
    } catch (error) {
        console.error("Error:", error);
        resultado.innerHTML = "";
        filtros.innerHTML = "";
        resumen.textContent = "0 Pokémon";
        mostrarEstado("No se pudo cargar la Pokédex. Revisa tu conexión o la API.", true);
    }
}

busqueda.addEventListener("input", aplicarFiltros);

obtenerDatos();
