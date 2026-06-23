# Waypoket (WayProcket)

Waypoket es una Aplicación Web Progresiva (PWA) enfocada en la administración eficiente e inteligente de las finanzas personales.

## 🚀 Tecnologías Principales

*   **Frontend:** ReactJS
*   **Enrutamiento:** React Router
*   **Componentes de UI y Estilos:** Material UI (MUI)
*   **Backend as a Service (BaaS):** Firebase (Autenticación, Cloud Firestore, Hosting, Storage, etc.)

## 📐 Enfoque de Desarrollo: Spec-Driven Development (SDD)

Este proyecto adopta firmemente la metodología **Spec-Driven Development**.

*   **Planificación Primero:** Ningún código de producción, nueva característica o refactorización significativa debe comenzar sin antes tener un documento de especificación detallado y aprobado.
*   **Fuente de Verdad:** Las especificaciones actúan como la fuente única de verdad. Si el código y la especificación difieren, se asume que el código es incorrecto hasta que se actualice la especificación.
*   **Diseño Consciente:** Fomenta pensar en los casos límite, la arquitectura de datos en Firebase y la experiencia del usuario (MUI) antes de la codificación.

## 🛠️ Instalación y Configuración Local

1.  Clona el repositorio:
    ```bash
    git clone <url-del-repositorio>
    cd Waypoket
    ```
2.  Instala las dependencias:
    ```bash
    npm install
    ```
3.  Configuración de Firebase:
    *   Crea un proyecto en Firebase y registra una aplicación web.
    *   Crea un archivo `.env` en la raíz del proyecto tomando como base `.env.example`.
    *   Añade tus credenciales de Firebase en el archivo `.env`.
4.  Inicia el servidor de desarrollo:
    ```bash
    npm start
    ```

## 📱 PWA (Progressive Web App)

La aplicación está diseñada con un enfoque _Mobile First_ y soporte PWA. Esto significa que los usuarios pueden instalar la aplicación en sus dispositivos móviles o de escritorio para obtener una experiencia rápida, confiable y similar a una aplicación nativa, incluyendo capacidades offline o en redes inestables gracias al uso de Service Workers.
