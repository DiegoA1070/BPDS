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
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
