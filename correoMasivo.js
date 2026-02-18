const nodemailer = require('nodemailer');

// Si pongo 1000 de golpe, me bloquean. 10 o 20 es seguro y rápido.
const TAMAÑO_LOTE = 10; 
const TOTAL_CORREOS_A_SIMULAR = 50; 

async function iniciarSistemaDeCorreos() {
    console.log("Configurando servidor SMTP...");

    // 1. Crear cuenta de prueba (Solo para desarrollo)
    // En producción, aquí irían mis credenciales de SendGrid, AWS SES o Gmail
    let testAccount = await nodemailer.createTestAccount();

    // 2. Crear el "Transportador" con POOLING
    // 'pool: true' es EL SECRETO para envíos masivos.
    // Mantiene las conexiones abiertas para no reconectar por cada email.
    const transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false, 
        pool: true,
        maxConnections: 5, // Usamos 5 conexiones paralelas
        maxMessages: 100, // Cuantos mensajes por conexión antes de renovar
        auth: {
            user: testAccount.user,
            pass: testAccount.pass,
        },
    });

    console.log("Servidor listo. Generando lista de destinatarios...");

    // 3. Generamos una lista falsa de correos (usuario1@test.com, usuario2@...)
    const listaDestinatarios = [];
    for (let i = 1; i <= TOTAL_CORREOS_A_SIMULAR; i++) {
        listaDestinatarios.push(`usuario${i}@ejemplo.com`);
    }

    // 4. Lógica de Envío por Lotes (Batching)
    // Dividimos la lista gigante en trozos pequeños para no saturar
    console.time("Tiempo de Envío");

    for (let i = 0; i < listaDestinatarios.length; i += TAMAÑO_LOTE) {
        const lote = listaDestinatarios.slice(i, i + TAMAÑO_LOTE);
        console.log(`\n Enviando lote ${i/TAMAÑO_LOTE + 1} (${lote.length} correos)...`);

        const promesasDeEnvio = lote.map(destinatario => {
            return transporter.sendMail({
                from: '"Sistema Node" <no-reply@miempresa.com>',
                to: destinatario,
                subject: "Hola Aviso Importante",
                text: `Hola ${destinatario}, este es un mensaje masivo de prueba.`,
                html: `<b>Hola ${destinatario}</b>, este es un mensaje masivo de prueba.`
            });
        });

        await Promise.all(promesasDeEnvio);
        console.log("Lote completado.");
    }

    console.timeEnd("Tiempo de Envío");
    console.log("\n ¡Todos los correos han sido procesados!");
    
    // Esto da un link para ver los correos falsos que "envie"
    console.log("Mirar un ejemplo del correo enviado aquí:");
    console.log(nodemailer.getTestMessageUrl(await transporter.sendMail({
        to: 'test@test.com', subject: 'Test', text: 'Hola pipol'
    })));
}

iniciarSistemaDeCorreos().catch(console.error);