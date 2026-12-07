'use strict';

const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET;
if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('Configura JWT_SECRET con al menos 32 bytes antes de iniciar la API');
}

function createToken(usuario) {
    let payload = {
        sub: String(usuario._id),
        email: usuario.email,
        rol: usuario.rol
    };
    return jwt.sign(payload, secret, { algorithm: 'HS256', expiresIn: '5m' });
}

function validateToken(req, res, next) {
    try {
        const match = /^Bearer ([^\s]+)$/i.exec(req.headers.authorization || '');
        if (!match) throw new Error('Falta el token');
        const payload = jwt.verify(match[1], secret, { algorithms: ['HS256'] });
        if (typeof payload.sub !== 'string' || !payload.sub ||
            !Number.isFinite(payload.exp) || payload.exp <= Math.floor(Date.now() / 1000)) {
            throw new Error('Token incompleto o caducado');
        }
        req.header.userId = payload.sub; // Recordar el Id del usuario que hizo el login
        req.header.userRol = payload.rol; // Recordar el rol del usuario que hizo el logeo
        next();
    }
    catch (ex) {
        res.status(401).send({ message: 'Token inválido' });
    }
}

module.exports = { createToken, validateToken };
