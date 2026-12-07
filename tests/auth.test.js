'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');
process.env.JWT_SECRET = randomBytes(32).toString('hex');
const jwt = require('jsonwebtoken');
const { createToken, validateToken } = require('../helpers/auth');
const Usuario = require('../models/usuarios');
const { registrar } = require('../controllers/usuarios');

function validate(token) {
    const result = { next: false, status: null };
    const req = { headers: token ? { authorization: token } : {}, header: {} };
    const res = { status(code) { result.status = code; return this; }, send() {} };
    validateToken(req, res, () => { result.next = true; });
    return { ...result, userId: req.header.userId, role: req.header.userRol };
}

test('token firmado conserva identidad y rol', () => {
    const token = createToken({ _id: 'usuario-1', email: 'test@example.com', rol: 'estandar' });
    const result = validate('Bearer ' + token);
    assert.equal(result.next, true);
    assert.equal(result.userId, 'usuario-1');
    assert.equal(result.role, 'estandar');
});

test('rechaza cabeceras ausentes, malformadas y firmas alteradas', () => {
    for (const token of [null, 'invalido', 'Bearer abc.def.ghi', 'Bearer a b']) {
        assert.equal(validate(token).status, 401);
    }
    const forged = jwt.sign({ sub: 'x', exp: 9999999999 }, randomBytes(32).toString('hex'));
    assert.equal(validate('Bearer ' + forged).status, 401);
});

test('rechaza tokens caducados y sin caducidad', () => {
    for (const claims of [{ sub: 'x', exp: 1 }, { sub: 'x' }, { exp: 9999999999 }]) {
        const token = jwt.sign(claims, process.env.JWT_SECRET);
        assert.equal(validate('Bearer ' + token).status, 401);
    }
});

test('fija el algoritmo HS256', () => {
    const token = jwt.sign({ sub: 'x', exp: 9999999999 }, process.env.JWT_SECRET, { algorithm: 'HS512' });
    assert.equal(validate('Bearer ' + token).status, 401);
});

test('la API exige una clave configurada', () => {
    const result = spawnSync(process.execPath,
        ['-e', "delete process.env.JWT_SECRET; require('./helpers/auth')"], { encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Configura JWT_SECRET/);
});

function register(body) {
    return new Promise(resolve => {
        const res = { statusCode: 200, status(code) { this.statusCode = code; return this; },
            send(data) { resolve({ code: this.statusCode, data }); } };
        registrar({ body }, res);
    });
}

test('registro público no permite escoger rol admin', async () => {
    const result = await register({ username: 'prueba', email: 'test@example.com', password: 'prueba', rol: 'admin' });
    assert.equal(result.code, 400);
});

test('registro crea usuario estándar y no devuelve el hash', async () => {
    const original = Usuario.prototype.save;
    Usuario.prototype.save = async function () { return this; };
    try {
        const result = await register({ username: 'prueba', email: 'test@example.com', password: 'prueba' });
        assert.equal(result.code, 200);
        assert.equal(result.data.usuario.rol, 'estandar');
        assert.equal('password' in result.data.usuario, false);
        assert.equal(result.data.usuario.username, 'prueba');
    } finally {
        Usuario.prototype.save = original;
    }
});
