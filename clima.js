const LAT = 4.5339;
const LON = -75.6811;

// FUENTE A: Wttr.in - Basada en estaciones
async function fuentePrimaria() {
    // format=j1 nos da el JSON limpio
    const response = await fetch('https://wttr.in/Armenia,Colombia?format=j1');
    if (!response.ok) throw new Error('Falló Wttr');
    const data = await response.json();
    return {
        fuente: 'Wttr.in (Estación Real)',
        temp: parseFloat(data.current_condition[0].temp_C)
    };
}

// FUENTE B: Respaldo Open-Meteo
async function fuenteRespaldo() {
    // Se agrega &timezone=auto para corregir desfases horarios
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current_weather=true&timezone=auto`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Falló Open-Meteo');
    const data = await response.json();
    return {
        fuente: 'Open-Meteo (Modelo Matemático)',
        temp: data.current_weather.temperature
    };
}

async function obtenerClimaReal() {
    console.log("Buscando datos de precisión...");

    try {
        const resultado = await fuentePrimaria();
        console.log(`Éxito con prioridad alta.`);
        mostrarResultado(resultado);
    } catch (errorPrimario) {
        console.warn("La fuente primaria tardó o falló. Usando respaldo...");
        
        try {
            // 2. Si falla, vamos al respaldo
            const respaldo = await fuenteRespaldo();
            mostrarResultado(respaldo);
        } catch (errorSecundario) {
            console.error("Todo falló. No hay conexión.");
        }
    }
}

function mostrarResultado(dato) {
    console.log("\n=============================");
    console.log(`Clima actual en Armenia`);
    console.log(`Temperatura: ${dato.temp}°C`);
    console.log(`Proveedor:   ${dato.fuente}`);
    console.log("=============================\n");
}

obtenerClimaReal();