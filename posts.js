const INICIO = 10;
const FIN = 98;
const URL_BASE = 'https://jsonplaceholder.typicode.com/posts';

async function descargarPosts() {
    console.log(`Iniciando descarga de post (${INICIO} al ${FIN})`);
    
    console.time('Tiempo total');

    const ids = [];
    for (let i = INICIO; i <= FIN; i++) {
        ids.push(i);
    }

    try {
        const promesas = ids.map(async (id) => {
            const res = await fetch(`${URL_BASE}/${id}`);
            if (!res.ok) throw new Error(`Fallo el post ${id}`);
            return res.json();
        });

        const resultados = await Promise.all(promesas);

        console.timeEnd('Tiempo total');

        console.log(`Descarga completa!`);
        console.log(`Total posts descargados: ${resultados.length}`);
    } catch (error) {
        console.log('Hubo un error en la descarga masiva', error.message);
        
    }
    
}

descargarPosts();