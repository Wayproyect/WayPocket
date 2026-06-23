# Spec 02: Dashboard Overview - Control de Ingreso Disponible

## 1. Resumen
Este documento describe la vista principal (Dashboard) de WayPocket. El objetivo primordial de esta pantalla es responder a la pregunta del usuario: **"¿Cuánto ingreso tengo disponible para gastar hasta mi próximo salario?"**. Además, provee un resumen claro de los saldos por pagar, el detalle de deudas a meses (cuotas) y la distribución del gasto por categorías.

## 2. Flujo de Usuario (UI/UX)
1.  **Tarjeta Principal (Ingreso Disponible):** En la parte superior, se muestra de forma prominente el monto disponible actual. Este cálculo restará los "saldos por pagar" del ingreso o saldo actual.
2.  **Resumen de Saldos por Pagar:**
    *   Una sección que muestra principalmente los **Saldos Próximos a Vencer** (aquellos que se deben cubrir antes de la próxima fecha de ingreso o fecha límite de pago).
    *   Una sub-sección o indicador claro para las **Deudas Totales**, permitiendo ver el panorama completo además de lo urgente.
    *   Dentro de este resumen, se destaca la porción que corresponde a **"Pagos a cuotas"** (meses sin intereses o préstamos diferidos).
    *   Para los pagos a cuotas, se muestra el saldo restante y el número de mensualidades faltantes (ej. "$100 restantes, faltan 3 meses").
3.  **Desglose Detallado (Modal Pantalla Completa):**
    *   Al hacer clic o tocar la sección de "Saldos por pagar", se abrirá un Modal a pantalla completa (utilizando el componente `Dialog` de MUI con la propiedad `fullScreen`).
    *   Este modal listará cada uno de los cargos pendientes, permitiendo al usuario ver exactamente a qué corresponde la deuda total.
4.  **Distribución de Gastos (Gráfica de Pastel):**
    *   Una sección visual que muestra qué categorías están demandando más dinero (ej. Comida, Transporte, Entretenimiento).
    *   Se utilizará una gráfica de pastel para visualizar esta proporción de forma rápida e intuitiva.

## 3. Arquitectura de Firebase (Propuesta de Colecciones)

Para soportar esta vista, necesitamos estructurar la información en Firestore:

### 3.1 Colección: `users` (o `userSettings` y Subcolecciones)
Para calcular el ingreso disponible de forma automática, el perfil del usuario almacenará sus fuentes de ingreso y métodos de pago recurrentes.

**Subcolección: `incomeSources` (Fuentes de Ingreso)**
Ejemplo: Quincenal $10,000.00 MXN.
*   `type` (string): 'salary', 'freelance', etc.
*   `amount` (number): Monto del ingreso esperado (ej. 10000).
*   `frequency` (string): 'biweekly' (quincenal), 'monthly' (mensual).
*   `nextPayday` (timestamp): Fecha del próximo pago esperado.

**Subcolección: `creditCards` (Tarjetas de Crédito)**
*   `name` (string): Nombre de la tarjeta.
*   `cutoffDay` (number): Día del mes en que hace corte (ej. 16).
*   `paymentDeadlineDay` (number): Día límite de pago (ej. 5).

### 3.2 Colección: `debts` / `installments` (Saldos y Cuotas)
Para manejar los saldos por pagar y especialmente los diferidos a meses.
*   `userId` (string): Relación con el usuario.
*   `description` (string): Concepto del cargo (ej. "Laptop", "Tarjeta de Crédito").
*   `totalAmount` (number): Monto original de la deuda.
*   `remainingAmount` (number): Cuánto falta por pagar en total.
*   `type` (string): 'regular' (un solo pago) o 'installment' (a cuotas).
*   `totalMonths` (number - opcional): Si es a cuotas, el plazo original (ej. 12).
*   `remainingMonths` (number - opcional): Cuántos meses faltan por pagar (ej. 3).
*   `dueDate` (timestamp): Cuándo se debe hacer el próximo pago o el pago único.

### 3.3 Colección: `transactions` (Gastos e Ingresos Históricos)
Para alimentar la gráfica de pastel.
*   `userId` (string): Relación con el usuario.
*   `amount` (number): Monto del gasto.
*   `category` (string): Categoría (ej. "Alimentación").
*   `type` (string): "expense" (para la gráfica solo sumaremos estos).
*   `date` (timestamp): Fecha del gasto (para filtrar por el mes actual).

## 4. Lógica del Frontend (Hooks y Componentes)

*   **Librería de Gráficos:** Se recomienda agregar una librería ligera y compatible con React como **`recharts`** para la gráfica de pastel.
*   **Componentes Clave (MUI):**
    *   `DashboardOverview`: Contenedor principal (`Grid` o `Stack`).
    *   `AvailableBalanceCard`: Tarjeta (`Card`, `Typography`) con énfasis en el saldo calculando: `currentBalance - totalDebtsDueThisPeriod`.
    *   `DebtsSummary`: Sección interactiva que, al hacer clic (usando `CardActionArea` de MUI), cambia un estado `isModalOpen` a `true`.
    *   `DebtDetailsModal`: Componente `Dialog` (con `fullScreen` y un `AppBar` superior con botón de cerrar) para el desglose.
    *   `CategoryPieChart`: Componente envoltorio para la gráfica de Recharts.
*   **Cálculo de "Faltan 3 meses":** La lógica deberá tomar el `remainingMonths` y `remainingAmount` de Firestore para formatear el texto: `Faltan ${remainingMonths} mensualidades (${formattedRemainingAmount})`.

## 5. Siguientes Pasos (Una vez aprobado el Spec)
1.  Actualizar Firestore Rules si es necesario para las nuevas colecciones.
2.  Instalar la librería de gráficos (`npm install recharts`).
3.  Crear la UI estática en `DashboardOverview.jsx` con datos falsos (mock data) para validar el diseño visual con MUI.
4.  Conectar los componentes a Firebase.
