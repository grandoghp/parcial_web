# API de usuarios y artículos

API académica en Node.js, Express y MongoDB. Incluye registro de usuarios, inicio de sesión con JWT y rutas de artículos con permisos diferenciados.

**Node.js 20.19+ · Express · Mongoose · MongoDB · bcrypt · JWT**

## Ejecutar

```sh
git clone https://github.com/grandoghp/parcial_web.git
cd parcial_web
npm ci
```

Copia `.env.example` como `.env`. Configura `MONGODB_URI`, `PORT` y una `JWT_SECRET` local de al menos 32 bytes. Para generar una clave, ejecuta lo siguiente y copia el resultado a `.env`:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
npm start
```

MongoDB debe estar activo. La dirección predeterminada es `http://127.0.0.1:1702`. El archivo `.env` no se incluye en Git.

## Rutas

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/api/usuario/registrar` | Público; crea usuarios estándar |
| POST | `/api/usuario/login` | Público; devuelve un JWT de cinco minutos |
| GET | `/api/articulos` | Usuario autenticado |
| POST | `/api/articulo` | Usuario autenticado con rol `admin` |

Consulta los cuerpos de ejemplo en [el manual de la API](MANUAL_DE_USUARIO.md).

## Autenticación

Las contraseñas se guardan con bcrypt. La firma JWT usa una clave de entorno y el algoritmo HS256; la API rechaza tokens caducados o malformados. El registro público no permite autoasignarse el rol de administrador y su respuesta no incluye el hash de la contraseña.

## Pruebas

```sh
npm test
```

Las pruebas verifican firma y caducidad del JWT, formato de la cabecera, algoritmo, configuración de la clave y restricciones del registro. La escritura del usuario se sustituye en memoria; no son pruebas de integración con MongoDB.

## Organización

- `routes/`: rutas de usuarios y artículos.
- `controllers/`: operaciones de registro, login y artículos.
- `models/`: modelos Mongoose.
- `helpers/auth.js`: emisión y validación de JWT.
- `application.js`: ensamblaje de Express.
- `index.js`: conexión a MongoDB e inicio del servidor.

## Alcance

Proyecto académico. Para un servicio público faltan controles como límites de intentos, validación más estricta de entradas y un flujo de administración de roles. Los administradores deben asignarse mediante un proceso confiable fuera del registro público. Cambiar `JWT_SECRET` invalida los tokens emitidos con la clave anterior.
