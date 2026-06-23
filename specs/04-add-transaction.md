# Spec 04: Registro de Cargos (Gastos y Deudas)

## 1. Resumen
Este documento describe el flujo y la lógica para que el usuario registre un nuevo cargo (gasto o deuda). Se implementará un botón flotante central de acceso rápido en la navegación, que desplegará un formulario inteligente capaz de manejar compras en efectivo, cargos regulares a tarjetas y compras a meses sin intereses (diferidos), prediciendo automáticamente en qué mes/año se deberá pagar según los cortes de cada tarjeta.

## 2. Flujo de Usuario (UI/UX)
1.  **Botón de Acceso Rápido (FAB):** Se colocará un `Fab` (Floating Action Button) centrado y sobrepuesto en la barra de navegación inferior (`BottomNavigation`).
2.  **Despliegue del Formulario:** Al hacer clic, se abrirá un componente `SwipeableDrawer` (estilo Bottom Sheet de iOS/Android) o un `Dialog` que presentará el formulario.
3.  **Campos del Formulario:**
    *   **Monto:** Campo numérico principal.
    *   **Categoría:** Menú desplegable (`Select`) que carga la lista desde el Perfil (Spec 03).
    *   **Forma de Pago:** Un selector que incluye "Efectivo" como opción fija, más la lista dinámica de Tarjetas de Crédito del usuario.
    *   **Diferido (Meses / Cuotas):**
        *   Este campo *solo* aparece o se habilita si la Forma de Pago seleccionada es una Tarjeta.
        *   Permite ingresar el número de mensualidades (ej. 3, 6, 12).
    *   **Pagar a (Mes-Año):**
        *   Se calcula automáticamente.
        *   Si es "Efectivo", se registra como gasto inmediato.
        *   Si es "Tarjeta", la app lee el "Día de Corte" de esa tarjeta. Si la compra de hoy es *antes* del día de corte, se asume que se paga en el ciclo actual. Si es *después* del día de corte, el pago brinca al ciclo del siguiente mes.
        *   El usuario podrá ver y modificar manualmente esta fecha si hubo un evento especial.

## 3. Arquitectura de Firebase
Expandimos la propuesta de la colección `transactions` que alimenta al Dashboard.

### Colección: `transactions`
Ubicación: `users/{uid}/transactions/{docId}`
*   `amount` (number): Monto total del cargo.
*   `categoryId` o `categoryName` (string): Categoría del gasto.
*   `paymentMethod` (string): 'cash' o el ID de la tarjeta usada.
*   `isInstallment` (boolean): ¿Es una compra a meses?
*   `installmentMonths` (number | null): Número de meses diferidos.
*   `targetPaymentCycle` (string): Mes y año objetivo en formato `MM-YYYY` (ej. "07-2026").
*   `date` (timestamp): Fecha y hora real de la compra.

## 4. Lógica de Cálculo del Ciclo (Pagar a)
> [!NOTE]
> Lógica crítica para la precisión financiera de la app.

Cuando el usuario selecciona una tarjeta:
1.  Obtener la `fecha actual` y el `día de corte` de la tarjeta.
2.  Si `día actual <= día de corte`: El pago corresponde a la fecha de pago de este mismo ciclo.
3.  Si `día actual > día de corte`: El pago "brinca" y corresponderá a la fecha de pago del ciclo del siguiente mes calendario.

## 5. Decisiones de Negocio Acordadas

1.  **Diferidos (Un solo Documento Maestro):** Cuando se realiza una compra a meses, Firestore creará un único documento (cargo maestro). Para evitar la proliferación de documentos, el detalle de cada mensualidad (estado de pago, monto, fecha objetivo) se guardará como un arreglo (Array de Objetos) dentro de este mismo documento maestro.
2.  **Cargos Diferidos Retroactivos:** El usuario puede editar el campo "Pagar a (Mes-Año)" para indicar que un cargo diferido empezó en un mes pasado (Ej. `02-2026`). El sistema generará todas las cuotas desde esa fecha, pero marcará automáticamente con `status: 'paid'` todas aquellas cuotas cuyo mes/año ya haya transcurrido frente al mes actual, evitando así afectar el ingreso disponible de hoy con deudas ya pasadas.
3.  **Impacto del Efectivo:** Al registrar un gasto en "Efectivo", este NO se va a la lista de "Saldos por pagar". En su lugar, se descuenta directamente del "Ingreso Disponible" y se suma a la Gráfica de Categorías del mes en curso.

## 6. Siguientes Pasos
1. Actualizar `Navigation.jsx` para incluir el botón central FAB.
2. Crear el componente `AddTransactionModal.jsx`.
3. Conectar la lógica de fechas basada en las tarjetas mockeadas en `Profile.jsx`.
