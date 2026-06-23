# Spec 01: Inicio de Sesión (Google Auth)

## 1. Resumen
Este documento describe el flujo inicial de registro e inicio de sesión para WayPocket. El acceso a la aplicación será exclusivamente a través de la autenticación de Google (Google Sign-In), eliminando el uso de correos, contraseñas o pines manuales, lo que garantiza un acceso rápido, seguro y sin fricciones.

## 2. Flujo de Usuario (UI/UX)
1.  **Pantalla de Bienvenida (`Login.jsx`):** El usuario no autenticado llega a la pantalla principal de la aplicación.
2.  **Llamado a la Acción:** La interfaz mostrará un título de bienvenida y un botón prominente: **"Iniciar Sesión con Google"**.
3.  **Proceso de Autenticación:**
    *   Al hacer clic, se abre el pop-up de autorización estándar de Google.
    *   El usuario selecciona su cuenta de Google.
4.  **Redirección:** Una vez autenticado con éxito por Firebase, el contexto global (`AuthContext`) detecta el usuario y el enrutador redirecciona automáticamente a la vista de "Inicio" (Dashboard).

## 3. Arquitectura de Firebase

### 3.1 Firebase Auth
Se utilizará el `GoogleAuthProvider` proporcionado por el SDK de Firebase. Este método generará automáticamente un `uid` (User ID) único para cada usuario basado en su cuenta de Google.

### 3.2 Firebase Firestore
El `uid` provisto por Google Auth será utilizado como identificador para la colección principal del usuario (`users/{uid}`), garantizando que sus finanzas y configuraciones sean totalmente privadas y exclusivas de esa cuenta.

## 4. Lógica del Frontend (Hooks y Componentes)
Se crearán/actualizarán los siguientes elementos en React:
*   **`useAuth` (Hook en `AuthContext.jsx`):** 
    *   Expondrá la función `loginWithGoogle()` que ejecuta `signInWithPopup(auth, provider)`.
    *   Escuchará los cambios de estado de sesión a través de `onAuthStateChanged`.
*   **`Login` (Componente en `Login.jsx`):** 
    *   Vista extremadamente minimalista con el botón de "Iniciar Sesión con Google".
    *   Manejo de errores visuales mediante un `Alert` en caso de que el usuario cancele el pop-up o falle la conexión.

## 5. Reglas de Seguridad de Firestore
La seguridad principal recaerá en comprobar que el usuario está autenticado, lo que servirá para la regla global del proyecto (como está implementada actualmente).

## 6. Configuración de Plataforma (Firebase Console)
*   Debe estar habilitado el proveedor de **Google** en *Authentication -> Sign-in method*.
*   El dominio de producción de la aplicación (ej. `waypoket.web.app`) debe estar en la lista de "Authorized domains" dentro de la misma sección de Authentication.
