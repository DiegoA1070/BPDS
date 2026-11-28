#  ControlPOS — Plataforma SaaS de Punto de Venta en AWS

**ControlPOS** es una aplicación web bajo el modelo **Software as a Service (SaaS)** desarrollada con **Next.js (App Router)** y **TypeScript**, desplegada en una infraestructura escalable y segura sobre **Amazon Web Services (AWS)**. 

El sistema permite a comercios minoristas y tiendas gestionar sus operaciones diarias de caja registradora (POS), control de inventario y seguimiento de cuentas por cobrar (fiados), garantizando el aislamiento de datos por negocio (`tenantId`) y el control de acceso basado en roles (`admin` y `empleado`).

🌐 **URL Pública en Producción:** [https://controlpos.tech](https://controlpos.tech) *(reemplazar con tu dominio activo)*

---

##  Arquitectura e Infraestructura en AWS

La infraestructura opera en la región **`us-east-1` (Norte de Virginia)** integrando cómputo, almacenamiento y enrutamiento seguro:

- **Amazon EC2 (Ubuntu Server 24.04 LTS):** Instancia virtual de cómputo donde se ejecuta el entorno de Node.js, la aplicación compilada de Next.js administrada con **PM2** y el servidor web **Nginx** como proxy inverso (puertos `80` y `443` con SSL/TLS).
- **Security Groups:** Firewall virtual que restringe el tráfico entrante exclusivamente a los puertos autorizados (`22` SSH administrativo, `80` HTTP y `443` HTTPS).
- **Amazon S3 (Simple Storage Service):** Almacenamiento de objetos en la nube destinado a activos estáticos, recursos multimedia y respaldos operativos (*backups*) del sistema.
- **DNS Personalizado & SSL:** Resolución de dominio propio hacia la infraestructura en AWS sin exposición de direcciones IP numéricas ni puertos en la URL pública.

---

## Flujo del Sistema y Control de Acceso

1. **Control de Acceso (`/login`):** Ningún módulo interno queda expuesto de forma abierta al público. La ruta raíz redirige automáticamente al inicio de sesión, donde el endpoint `/api/auth/login` valida las credenciales y asigna el rol (`admin` o `empleado`) y el identificador del comercio (`tenantId`).
2. **Terminal Caja POS (`/pos`):** Búsqueda instantánea por nombre o escaneo mediante lector de código de barras (presionar `Enter` agrega el producto directo al carrito). Valida existencias disponibles, calcula el total en tiempo real y permite cobrar en **Efectivo**, **Transferencia/QR** o **Fiado**.
3. **Gestión de Inventario (`/inventory`):** Módulo protegido exclusivamente para el rol **`admin`** (los empleados son redirigidos automáticamente). Permite registrar nuevos productos, precios, códigos de barras y monitorear el descuento automático de stock tras cada venta.
4. **Control de Fiados / Deudas (`/deudas`):** Accesible para administradores y empleados para consultar créditos pendientes por cliente y registrar su pago.

---

## 📁 Estructura del Proyecto

```text
controlpos-saas/
├── .github/
│   └── workflows/
│       └── deploy.yml              # Pipeline CI/CD con GitHub Actions hacia AWS (S3 + EC2)
├── app/
│   ├── api/
│   │   └── auth/
│   │       └── login/
│   │           └── route.ts        # Endpoint de autenticación y asignación de rol/tenant
│   ├── deudas/
│   │   └── page.tsx                # Vista de gestión y cobro de fiados
│   ├── inventory/
│   │   └── page.tsx                # Vista administrativa de inventario (Solo Admin)
│   ├── login/
│   │   └── page.tsx                # Pantalla inicial de control de acceso
│   ├── pos/
│   │   └── page.tsx                # Terminal de Punto de Venta (Caja)
│   ├── globals.css                 # Estilos globales con Tailwind CSS
│   ├── layout.tsx                  # Layout raíz y proveedor de contexto global
│   └── page.tsx                    # Controlador de redirección inicial según sesión
├── components/
│   ├── Cart.tsx                    # Ticket de venta, métodos de pago y validación de cobro
│   ├── Navbar.tsx                  # Barra de navegación dinámica según rol
│   └── ProductCard.tsx             # Tarjeta interactiva de producto con alerta de stock
├── context/
│   └── CartContext.tsx             # Estado global (sesión, carrito, inventario y deudas)
├── public/                         # Archivos estáticos públicos (favicon, capturas, iconos)
├── types/
│   └── index.ts                    # Definición de interfaces TypeScript (User, Product, Debt)
├── next.config.ts                  # Configuración del compilador y servidor Next.js
├── package.json                    # Dependencias y scripts del proyecto
└── README.md                       # Documentación técnica del proyecto
```

---

##  Getting Started (Instalación y Ejecución Local)

### Prerrequisitos
- **Node.js** `v20.x` o superior
- **npm** `v10.x` o superior
- **Git**

### Pasos para ejecutar en local
1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/tu-usuario/controlpos-saas.git
   cd controlpos-saas
   ```

2. **Instalar las dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Crea un archivo `.env.local` en la raíz del proyecto:
   ```env
   AWS_REGION=us-east-1
   NEXT_PUBLIC_APP_NAME=ControlPOS
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Credenciales de Prueba (Entorno Demo)
| Rol | Correo | Contraseña | Permisos |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@tienda.com` | `admin123` | Caja POS, Inventario completo, Fiados |
| **Empleado** | `cajero@tienda.com` | `cajero123` | Caja POS y cobro de Fiados |

---

## 📦 Build y Deploy (Compilación y Despliegue en AWS)

### Compilación manual para producción
```bash
npm run build
npm run start
```

### Despliegue en EC2 con PM2 y Nginx
En la instancia **Amazon EC2**, la aplicación se ejecuta de forma persistente mediante **PM2** en el puerto interno `3000`, mientras **apache** actúa como proxy inverso exponiendo el servicio de manera segura bajo el dominio personalizado:
```bash
npm install
npm run build
pm2 restart controlpos || pm2 start npm --name "controlpos" -- start
```

### Despliegue Automatizado CI/CD (GitHub Actions)
Cada integración aprobada mediante *Pull Request* hacia la rama `main` ejecuta el flujo definido en `.github/workflows/deploy.yml`:
1. Instala dependencias (`npm ci`) y compila el proyecto (`npm run build`).
2. Autentica las credenciales de AWS en `us-east-1`.
3. Sincroniza los archivos estáticos en el *bucket* de **Amazon S3**.
4. Actualiza y reinicia el servicio en la instancia **Amazon EC2**.

---

## 📸 Evidencias de Funcionamiento

| Inicio de sesión | Caja POS |
| :---: | :---: |
| ![Inicio de sesión](docs/screenshots/login.png) | ![Caja POS](docs/screenshots/caja-pos.png) |

## 📚 Recursos Adicionales
- [Documentación Oficial de Next.js (App Router)](https://nextjs.org/docs)
- [Documentación de Amazon EC2](https://docs.aws.amazon.com/ec2/)
- [Documentación de Amazon S3](https://docs.aws.amazon.com/s3/)
