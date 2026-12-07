'use strict';

let mongoose = require('mongoose');
let application = require('./application');

const port = Number(process.env.PORT || 1702);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT debe ser un entero entre 1 y 65535');
}

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ejemploweb').then(
    () => {
        console.log('Conexion exitosa');
        application.listen(port);
    },
    err => {
        console.error('No se pudo conectar a MongoDB:', err.message);
        process.exitCode = 1;
    }
);
