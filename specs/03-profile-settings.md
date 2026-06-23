# Spec 03: Perfil y Configuración Financiera (Ingresos y Métodos de Pago)

## 1. Resumen
Este documento detalla la vista de Perfil / Configuración de la aplicación WayPocket. El propósito de esta sección es permitir al usuario administrar sus flujos de efectivo constantes (fuentes de ingreso) y sus herramientas de apalancamiento o métodos de pago (tarjetas de crédito). Esta información es fundamental para que el "Dashboard Overview" (Spec 02) pueda realizar cálculos automáticos sobre cuánto dinero está disponible y cuándo vencen las deudas.

## 2. Flujo de Usuario (UI/UX)
La pantalla de perfil utilizará un diseño de **una sola columna centrada**, priorizando un aspecto limpio y espacioso (estilo "Billetera Digital"). La interfaz está dividida en tres pestañas (Tabs):

**Patrón de Diseño General para todas las pestañas:**
*   **Empty State (Estado Vacío):** Si no hay elementos registrados, se mostrará un recuadro estético y centrado invitando al usuario a agregar su primer registro mediante un botón de Acción Principal.
*   **Listado Lleno:** Si hay elementos, se mostrarán como una lista de tarjetas (Cards). En la esquina superior derecha del listado aparecerá un botón estándar `[+ Agregar]`.
*   **Modales de Captura:** Los formularios para crear o editar **nunca** estarán fijos en la pantalla. Se abrirán dentro de un `Dialog` (Modal) flotante para no saturar la vista principal.
*   **Edición Universal:** Todas las tarjetas (Ingresos, Métodos de Pago y Categorías) tendrán un botón de "Editar" que abrirá el Modal correspondiente con los datos precargados.

### 2.1 Sección de Ingresos (Fuentes de Efectivo)
*   **Listado:** Muestra las fuentes de ingreso registradas actualmente.
*   **Formulario (Modal):**
    *   **Concepto/Alias:** Ej. "Nómina Principal".
    *   **Cantidad Libre (Monto neto):** Campo numérico.
    *   **Período:** Diario, Semanal, Decenal, Quincenal, Mensual, Anual.

### 2.2 Sección de Métodos de Pago (Tarjetas de Crédito)
*   **Listado:** Tarjetas visuales con resumen de fechas y límites.
*   **Formulario (Modal):**
    *   **Alias / Banco:** Ej. "NuBank".
    *   **Límite de Crédito:** Monto total.
    *   **Fecha de Corte:** Día (1-30).
    *   **Fecha Límite de Pago:** Día (1-30).

### 2.3 Sección de Categorías de Gastos
*   **Listado:** Categorías personalizadas.
*   **Formulario (Modal):**
    *   **Nombre de la Categoría:** Campo de texto.

## 3. Arquitectura de Firebase (Actualización)

El perfil del usuario autenticado en Firestore (`users/{uid}`) actuará como raíz para tres subcolecciones clave:

### 3.1 Subcolección: `incomeSources`
Ubicación: `users/{uid}/incomeSources/{docId}`
*   `alias` (string): Nombre dado al ingreso (por defecto "Ingreso Principal").
*   `amount` (number): Cantidad libre esperada.
*   `period` (string): 'daily' | 'weekly' | 'decenal' | 'biweekly' | 'monthly' | 'yearly'.
*   `createdAt` (timestamp).

### 3.2 Subcolección: `creditCards`
Ubicación: `users/{uid}/creditCards/{docId}`
*   `alias` (string): Nombre o banco de la tarjeta.
*   `limit` (number): Límite de crédito.
*   `cutoffDay` (number): Día del mes (1 al 30) que marca el fin del periodo de gastos.
*   `paymentDay` (number): Día del mes (1 al 30) en que se debe liquidar el saldo.
*   `createdAt` (timestamp).

### 3.3 Subcolección: `categories`
Ubicación: `users/{uid}/categories/{docId}`
*   `name` (string): Nombre de la categoría.
*   `createdAt` (timestamp).

## 4. Lógica del Frontend
*   Se utilizará **`react-hook-form`** (si está disponible, o gestión de estado tradicional en React) para manejar las validaciones de los formularios, especialmente asegurar que las fechas de corte/pago no sean números absurdos como el 45.
*   Componentes de Material UI a usar: `Tabs` o `Accordion` para organizar, `TextField` (tipo number), `Select`, `MenuItem`, `Card`.

## 5. Decisiones de Negocio Acordadas

1.  **Días Máximos:** Para fechas de corte y de pago, el valor máximo permitido en los formularios será el día **30**. (Se asume que ningún banco o muy raramente cortan el 31, evadiendo problemas con febrero).
2.  **Cálculo de Quincenas:** Cuando se selecciona un ingreso "Quincenal", el sistema asumirá de forma fija y automática que los pagos ocurren los días **1 y 15** de cada mes.

## 6. Siguientes Pasos
1. Crear el archivo `src/pages/ProfileSettings.jsx`.
2. Implementar los formularios con Material UI.
3. Conectar la lógica para guardar directamente en Firebase dentro de la colección del usuario autenticado.
