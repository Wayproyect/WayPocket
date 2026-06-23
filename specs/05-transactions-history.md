# Spec 05: Historial y Administración de Movimientos

## 1. Resumen
Este documento describe la vista de "Movimientos" (Transacciones), donde el usuario podrá auditar, filtrar y eliminar los cargos y gastos registrados. Esta vista funcionará como el "estado de cuenta" global de WayPocket, brindando total transparencia sobre cómo se ha distribuido el dinero.

## 2. Flujo de Usuario y Navegación
1.  **Acceso:** Se agregará un nuevo ícono en la barra de navegación inferior (`BottomNavigation`). La estructura del menú será:
    *   `[Inicio]` - `[Movimientos]` - `[(+) FAB]` - `[Perfil]` - `[Salir]`
2.  **Vista Principal (Lista de Movimientos):**
    *   Una lista cronológica de las transacciones, ordenadas de las más recientes a las más antiguas.
    *   Cada elemento de la lista mostrará:
        *   Categoría (Icono o Nombre).
        *   Monto ($).
        *   Forma de Pago (Efectivo o el nombre de la Tarjeta).
        *   Fecha del cargo y "Ciclo Objetivo" (Cuándo se debe pagar).
        *   Etiqueta de Diferido (Ej. "1 de 3 cuotas") si aplica.

## 3. Funciones Clave (UI/UX)
1.  **Filtros Rápidos:**
    *   Botones superiores (Tabs o Chips) para filtrar por **Mes/Ciclo** (ej. Junio 2026, Mayo 2026).
    *   *(Opcional a futuro: Filtrar por "Solo Efectivo" o "Solo Tarjetas").*
2.  **Eliminación de Movimientos:**
    *   Al deslizar un movimiento o al presionar un ícono de papelera, el usuario podrá eliminar el cargo.
    *   **Lógica Crítica:** Al eliminar una transacción, automáticamente se recalculará el "Ingreso Disponible" y la "Deuda Total" en el Dashboard. Si era a meses, se elimina el documento maestro y desaparecen todas las cuotas futuras de ese cargo.
3.  **Edición (Fase 2):**
    *   Para el MVP, la forma más segura de "editar" un error es eliminando la transacción y volviéndola a registrar con el botón flotante (+).

## 4. Arquitectura de Datos (Firebase)
Esta vista consumirá la colección existente `users/{uid}/transactions` mediante el hook `useFirestore`.
*   Se requerirá ordenar los datos por el campo `date` en orden descendente.
*   Al ejecutar `deleteDocument(id)` en el hook, Firestore eliminará el registro maestro y la UI reaccionará instantáneamente gracias a `onSnapshot`.

## 5. Decisiones de Negocio a Confirmar
> [!WARNING]
> Requiere revisión antes de la implementación:
1.  **Filtro por Defecto:** ¿Al entrar a "Movimientos" quieres ver el historial de TODOS los tiempos cargado de una vez, o prefieres que por defecto solo te muestre los movimientos del **mes en curso** para no saturar la pantalla (y añadir un selector para ver meses pasados)?
2.  **Edición vs Borrado:** ¿Estás de acuerdo con manejar errores mediante "Eliminar y volver a crear" para esta primera versión (MVP)? Es una práctica común y nos ahorra construir formularios complejos de edición.
