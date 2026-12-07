'use strict';

let Usuario = require('../models/usuarios');
let auth = require('../helpers/auth');
let bcrypt = require('bcryptjs');

function registrar(req, res) {
    let email = req.body.email;
    let password = req.body.password;
    let username = req.body.username;
    const rol = 'estandar';

    if (!email || !password || !username) {
        return res.status(400).send({ message: 'Debe enviar username, email y password' });
    }
    if (req.body.rol && req.body.rol !== rol) {
        return res.status(400).send({ message: 'El registro público solo crea usuarios estándar' });
    }
    let usuario = new Usuario({
        username: username,
        email: email,
        password: bcrypt.hashSync(password, 10),
        rol: rol
    });
    usuario.save().then(
        (usuario) => {
            const publico = usuario.toObject();
            delete publico.password;
            res.status(200).send({ usuario: publico });
        }
    ).catch(
        (err) => {
            res.status(500).send({ message: 'Error al registrar el usuario' });
        }
    );
}

function login(req, res) {
    let emailParametro = req.body.email;
    let passwordParametro = req.body.password;
    if (!emailParametro || !passwordParametro) {
        return res.status(400).send({ message: 'Debe enviar email y password' });
    }
    Usuario.findOne({ email: emailParametro }).then(
        (usuario) => {
            if (!usuario) {
                return res.status(404).send({ message: 'No existe el usuario' });
            }
            if (!bcrypt.compareSync(passwordParametro, usuario.password)) {
                return res.status(401).send({ message: 'Contraseña incorrecta' });
            }
            res.status(200).send({ token: auth.createToken(usuario) });
        }
    ).catch(
        (err) => {
            res.status(500).send({ message: 'Error al realizar el login' });
        }
    );
}

module.exports = { registrar, login };
