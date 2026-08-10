# Sistema de Gestión de Usuarios (CRUD con Roles)

## Descripción del Proyecto

Este proyecto consiste en una aplicación web full-stack desarrollada para la gestión eficiente de usuarios mediante un sistema CRUD (Crear, Leer, Actualizar y Eliminar). 

La arquitectura implementa un control de acceso basado en roles (**Administrador** y **Usuario regular**),
garantizando la seguridad de la información mediante autenticación por **JSON Web Tokens (JWT)** y encriptación de contraseñas. 

* **Rol Administrador:** Acceso completo a la gestión de la plataforma (creación de usuarios, edición global de perfiles/contraseñas y eliminación de registros).
* **Rol Usuario Regular:** Acceso de lectura y permisos restringidos exclusivamente a la edición de su propio perfil.

---

## Tecnologías, Herramientas y Entorno

* **Lenguajes de Programación:** TypeScript, JavaScript
* **Estructura y Estilos (Maquetación):** HTML5, CSS3
* **Entorno de Desarrollo (IDE):** Visual Studio Code (VS Code)
* **Backend:** Node.js, Express
* **Frontend:** React, Vite
* **Base de Datos & ORM:** PostgreSQL, Drizzle ORM
* **Seguridad & Autenticación:** JSON Web Tokens (`jsonwebtoken`), BcryptJS (`bcryptjs`)
* **Control de Versiones:** Git, GitHub
* **Asistente de Desarrollo:** Inteligencia Artificial (utilizada como apoyo colaborativo en la arquitectura de código, depuración de errores, diseño de la lógica de autorización y optimización de flujos de trabajo).

---
