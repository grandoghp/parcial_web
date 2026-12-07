# Ejemplos de la API

Base local: `http://127.0.0.1:1702`. Las peticiones con cuerpo usan `Content-Type: application/json`.

## Registrar un usuario estándar

`POST /api/usuario/registrar`

```json
{
  "username": "prueba",
  "email": "prueba@example.com",
  "password": "clave-exclusiva-de-prueba"
}
```

Devuelve el usuario sin el campo `password`. El registro público no crea administradores.

## Iniciar sesión

`POST /api/usuario/login`

```json
{
  "email": "prueba@example.com",
  "password": "clave-exclusiva-de-prueba"
}
```

La respuesta contiene `token`. Caduca a los cinco minutos. Envía la cabecera `Authorization: Bearer TU_TOKEN` en las rutas protegidas.

## Consultar artículos

`GET /api/articulos`

Requiere un token válido de un usuario estándar o administrador. Devuelve un arreglo de artículos.

## Crear un artículo

`POST /api/articulo`

Requiere un token de administrador. Un usuario estándar recibe HTTP 403.

```json
{
  "titulo": "Teclado",
  "descripcion": "Teclado de oficina",
  "precio": 80000
}
```

La creación correcta devuelve HTTP 201. Las rutas y campos de este documento corresponden a `routes/` y `controllers/`.
