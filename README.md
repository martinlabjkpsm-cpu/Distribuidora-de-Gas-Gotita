# Distribuidora de Gas Gotita · Frontend

Aplicación web en React para la distribuidora de gas licuado (caso **Distribuidora de Gas El Volcán**, Forma C, DSY1104 – Desarrollo Fullstack II, Duoc UC). Es el frontend de la EP3: consume la API REST del backend con **Axios**, inicia sesión con **JWT** y muestra cada pantalla según el **rol** del usuario.

## Integrantes
- Rocío Sáez (roc.saez@duocuc.cl)
- Martín Escobar (mart.escobarc@duocuc.cl)

## Descripción del caso
La empresa opera con cuadernos y hojas sueltas, lo que genera falta de trazabilidad, descuadres de caja, saturación de la operadora telefónica y pedidos duplicados o extraviados. El sistema centraliza los pedidos: el cliente pide su gas, la operadora lo asigna a un repartidor y el repartidor actualiza el estado hasta "entregado".

## Repositorios y enlaces
| | |
|---|---|
| Frontend (este repositorio) | https://github.com/martinlabjkpsm-cpu/Distribuidora-de-Gas-Gotita |
| Backend (Spring Boot + PostgreSQL) | https://github.com/martinlabjkpsm-cpu/Distribuidora-de-Gas-Gotita-Backend |
| Frontend desplegado (EC2 mpi1) | http://44.197.143.61:5173 |
| API | http://100.50.188.30:8080/api/v1 |
| Swagger (documentación de la API) | http://100.50.188.30:8080/swagger-ui.html |

Las IP son de AWS Academy y cambian si el laboratorio se reinicia.

## Tecnologías
- React 19 + Vite
- React Router (`react-router-dom`) con rutas protegidas por rol
- Axios (instancia única con interceptores)
- Bootstrap 5 (diseño responsivo)
- Vitest + Testing Library + jsdom (pruebas unitarias, Axios simulado con `vi.mock`)

## Arquitectura
```
Pantalla (pages/)  →  Context / estado  →  services/ (Axios)  →  API Spring Boot  →  PostgreSQL (RDS)
                                              ↑ dto/ arma el cuerpo y convierte la respuesta
```
- `services/api.js`: una sola instancia de Axios con `baseURL` (`VITE_API_URL`) y timeout de 10 s. El interceptor de solicitud agrega `Authorization: Bearer <token>`; el de respuesta, ante un 401, borra la sesión y manda a `/login`.
- `services/sesion.js`: guarda el token y el usuario en `sessionStorage`.
- `services/errores.js`: convierte cualquier error de Axios en un mensaje para la pantalla (400, 401, 403, 404, 409, tiempo agotado o sin conexión). No se usa `alert()`.
- `dto/`: un archivo por recurso (`auth`, `usuario`, `producto`, `pedido`). Arman exactamente el cuerpo que espera la API y traducen la respuesta al objeto de la pantalla.
- Cada pantalla tiene estado de carga, de éxito y de error.

## Qué consume de la API
| Pantalla | Endpoints |
|---|---|
| Login / Registro | `POST /auth/login`, `POST /auth/register`, `GET /auth/me` |
| Catálogo, Categorías, Ofertas, Detalle | `GET /productos`, `GET /categorias` |
| Portal cliente (checkout) | `GET /zonas`, `POST /pedidos` |
| Resultado y Mis pedidos | `GET /pedidos`, `GET /pedidos/{id}`, `GET /pedidos/{id}/historial` |
| Central de despacho (operadora) | `GET /pedidos`, `GET /usuarios/repartidores`, `PATCH /pedidos/{id}/repartidor`, `PATCH /pedidos/{id}/estado` |
| Mis entregas (repartidor) | `GET /pedidos`, `PATCH /pedidos/{id}/estado`, `GET /pedidos/rendicion` |
| Panel de administración | CRUD de `/usuarios`, `/productos`, `/categorias` y `GET /pedidos` |

Reglas de negocio que se ven en pantalla: un pedido no puede pasar a EN CAMINO sin repartidor asignado (409) y no se puede pedir más que el stock disponible (409). El precio y el total los calcula siempre el servidor.

## Cómo instalar y ejecutar
1. Crear el archivo `.env.local` en la raíz (no se sube a GitHub):
   ```
   VITE_API_URL=http://100.50.188.30:8080/api/v1
   ```
2. Instalar y levantar:
   ```bash
   npm install
   npm run dev -- --host --port 5173
   ```
   En la instancia EC2 corre como servicio `systemd` (`gotita-frontend`), así que arranca solo al prender la máquina.

El backend debe tener en `CORS_ORIGINS` la dirección del frontend (por ejemplo `http://44.197.143.61:5173`).

## Cómo probar
```bash
npm run test:run   # ejecuta todas las pruebas una vez
npm run test:cov   # pruebas + reporte de cobertura (carpeta coverage/, no se sube a GitHub)
npm run build      # compila el proyecto para producción
```
Las pruebas de `services/*ApiService.test.js` reemplazan Axios con `vi.mock('./api')`, así que no necesitan la API encendida.

La prueba "el precio residencial del cilindro de 5kg debe ser 5000" (`src/data/catalogoGasGotita.test.js`) falla a propósito, por indicación del docente, para mostrar cómo se detecta y se corrige un error. Por eso `vite.config.js` tiene `reportOnFailure: true`.

## Usuarios de prueba (cargados en la base)
| Rol | RUT | Contraseña |
|---|---|---|
| Administrador | 11111111-1 | 12345678 |
| Operadora | 22222222-2 | 12345678 |
| Repartidor | 33333333-3 | 12345678 |
| Cliente | 44444444-4 | 12345678 |

La contraseña es el valor de `DEMO_PASSWORD` del backend; en la base solo se guarda su hash BCrypt.

## Rutas
| Ruta | Página | Acceso |
|---|---|---|
| `/` | Inicio | Público |
| `/catalogo`, `/categoria/:nombre`, `/buscar/:texto` | Catálogo con filtros y buscador | Público |
| `/categorias` | Categorías | Público |
| `/producto/:id` | Detalle de producto | Público |
| `/ofertas` | Ofertas y destacados | Público |
| `/nosotros`, `/contacto`, `/blog`, `/blog/:id` | Vistas informativas | Público |
| `/login`, `/registro` | Inicio de sesión y registro | Público |
| `/cliente` | Catálogo + carrito + confirmación del pedido | Cliente o Administrador |
| `/pedido/:id` | Resultado del pedido | Cliente o Administrador |
| `/mis-pedidos` | Seguimiento de mis pedidos | Cliente o Administrador |
| `/operador` | Asignación y despacho de pedidos | Operadora o Administrador |
| `/repartidor` | Mis entregas (en camino / entregado) | Repartidor o Administrador |
| `/admin` | Panel: resumen, pedidos, productos, categorías, usuarios, reportes | Administrador |
| `/sin-acceso` | 403: sesión iniciada pero sin permiso | — |
| `*` | 404: página no encontrada | — |

Sin sesión, una ruta protegida manda a `/login`. El menú superior muestra solo las opciones del rol, pero la API vuelve a validar el rol en cada solicitud.

## Estructura del proyecto
```
src/
├── components/          la interfaz (Atomic Design)
│   ├── Atoms/           piezas mínimas: Boton, Input, Select, Etiqueta, LinkNav...
│   ├── Molecules/       CampoFormulario, TarjetaProducto, ItemCarrito, Buscador...
│   ├── Organisms/       EncabezadoPrincipal (menú por rol), CatalogoGas, CarritoCompras, formularios, tablas...
│   └── Templates/       MainLayoutTemplate y AuthLayoutTemplate
├── pages/               una página por ruta
├── routes/              RutaProtegida (sesión y rol)
├── context/             AuthContext (sesión JWT), CartContext (carrito), ProductosContext (catálogo de la API)
├── dto/                 auth, usuario, producto y pedido: cuerpo de la solicitud y respuesta de la API
├── services/            api.js (Axios), sesion.js, errores.js y un servicio por recurso
├── hooks/               useTituloPagina
├── data/                textos e imágenes de apoyo
└── utils/               funciones puras: validaciones, precios, formato
```

## Material complementario
ERS, manual de usuario y documentación de la API e integración: se entregan en AVA.