# Agent Instructions & Guidelines (AGENTS.md)

Este documento establece las reglas, directrices y el contexto del sistema para cualquier Agente de IA, LLM o Asistente de Codificación (como GitHub Copilot, Cursor, Gemini, etc.) que colabore en el desarrollo de **Waypoket**.

## 🎯 Contexto del Proyecto
*   **Nombre:** Waypoket (WayProcket)
*   **Propósito:** PWA enfocada en la administración de finanzas personales.
*   **Stack Tecnológico:** ReactJS, React Router, Material UI (MUI), Firebase.
*   **Metodología Principal:** Spec-Driven Development (Desarrollo Guiado por Especificaciones).

## 🤖 Reglas de Operación Críticas (Específicas para Agentes)

### 1. Spec-Driven Development (SDD)
*   **LEER ANTES DE ESCRIBIR:** Antes de implementar cualquier característica, modificar la base de datos o cambiar la interfaz, el Agente **debe** buscar y leer el documento de especificación (`.md` en la carpeta `/specs` o similar) relevante para la tarea.
*   **SI NO HAY SPEC, PROPÓN UNO:** Si el desarrollador humano (USER) solicita una nueva funcionalidad y no existe una especificación previa, el Agente debe proponer redactar la especificación primero, solicitando detalles de la UI, la lógica de Firebase y las rutas necesarias.
*   **ACTUALIZACIONES:** Si durante el desarrollo se descubre que la implementación difiere del spec por razones técnicas, el Agente debe sugerir primero actualizar el documento de especificación.

### 2. Pautas Tecnológicas
*   **Material UI (MUI):** Evita crear CSS personalizado, archivos `.css` puros o estilos en línea genéricos. Usa exclusivamente los componentes de MUI, sus directivas de diseño (`Grid`, `Stack`, `Box`) y el prop `sx` o los hooks de theming (`useTheme`, `styled`) para la estilización.
*   **Firebase:** Sigue las mejores prácticas para bases de datos NoSQL con Firestore (evita anidamiento profundo cuando no sea necesario, favorece colecciones de nivel superior con referencias, maneja la seguridad mediante Reglas de Firestore, no desde el cliente frontend únicamente).
*   **React Router:** Usa las últimas versiones y enfoques de React Router (por ejemplo, `createBrowserRouter` si se está en v6.4+).
*   **PWA:** Considera que la aplicación debe ser offline-first o resiliente a la red. Cualquier manejo de estado local o caché de datos (como la persistencia de sesión de Firebase) debe ser configurado correctamente.

### 3. Código Limpio y Arquitectura
*   **Componentes Modulares:** Separa la lógica de negocio (hooks personalizados que hablan con Firebase) de los componentes de presentación (componentes que solo renderizan MUI).
*   **Manejo de Errores:** Incluye siempre un manejo robusto de errores, especialmente para las interacciones con Firebase, y utiliza componentes de MUI (como `Snackbar` o `Alert`) para notificar al usuario.

*Nota para el Agente: Tu objetivo principal es ayudar al desarrollador a mantener la consistencia del proyecto asegurando que todo código tenga su base en un spec bien definido.*
