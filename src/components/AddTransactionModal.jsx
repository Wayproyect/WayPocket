import React, { useState, useEffect } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, DialogActions, Button, 
  TextField, MenuItem, Stack, Typography, FormControlLabel, Checkbox, 
  InputAdornment, Box, useTheme
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useFirestore } from '../hooks/useFirestore';

export default function AddTransactionModal({ open, onClose, transactionToEdit }) {
  const theme = useTheme();
  
  // Traer datos de Firebase
  const { data: MOCK_CATEGORIES } = useFirestore('categories');
  const { data: MOCK_CARDS } = useFirestore('creditCards');
  const { addDocument: addTransaction, updateDocument: updateTransaction } = useFirestore('transactions');

  const { control, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      amount: '',
      categoryId: '',
      description: '',
      paymentMethod: 'cash',
      isInstallment: false,
      installmentMonths: '',
      targetCycle: ''
    }
  });

  useEffect(() => {
    if (transactionToEdit) {
      reset({
        amount: transactionToEdit.amount || '',
        categoryId: transactionToEdit.categoryId || '',
        description: transactionToEdit.description || '',
        paymentMethod: transactionToEdit.paymentMethod || 'cash',
        isInstallment: transactionToEdit.isInstallment || false,
        installmentMonths: transactionToEdit.installmentMonths || '',
        targetCycle: transactionToEdit.targetCycle || ''
      });
    } else {
      reset({
        amount: '',
        categoryId: '',
        description: '',
        paymentMethod: 'cash',
        isInstallment: false,
        installmentMonths: '',
        targetCycle: ''
      });
    }
  }, [transactionToEdit, reset]);

  const selectedPaymentMethod = watch('paymentMethod');
  const isInstallment = watch('isInstallment');

  // Lógica para predecir el ciclo de pago (Pagar a)
  useEffect(() => {
    if (selectedPaymentMethod === 'cash') {
      setValue('targetCycle', 'Inmediato (Efectivo)');
      return;
    }

    const card = MOCK_CARDS.find(c => c.id === selectedPaymentMethod);
    if (card) {
      const today = new Date();
      const currentDay = today.getDate();
      let targetMonth = today.getMonth() + 1; // 1-12
      let targetYear = today.getFullYear();

      // Si hoy es mayor al día de corte, el cargo pasa al SIGUIENTE ciclo
      if (currentDay > card.cutoffDay) {
        targetMonth += 1;
        if (targetMonth > 12) {
          targetMonth = 1;
          targetYear += 1;
        }
      }

      const formattedMonth = targetMonth.toString().padStart(2, '0');
      setValue('targetCycle', `${formattedMonth}-${targetYear}`);
    }
  }, [selectedPaymentMethod, setValue, MOCK_CARDS]);

  const onSubmit = async (data) => {
    try {
      const transactionData = {
        ...data,
        amount: parseFloat(data.amount),
        date: transactionToEdit?.date || new Date()
      };

      if (data.isInstallment && data.installmentMonths > 0) {
        transactionData.installmentMonths = parseInt(data.installmentMonths, 10);
        
        // Crear arreglo de cuotas (installments)
        const installments = [];
        const baseAmount = transactionData.amount / transactionData.installmentMonths;
        
        let [currentMonth, currentYear] = transactionData.targetCycle.split('-').map(Number);
        
        const today = new Date();
        const currentActiveMonth = today.getMonth() + 1;
        const currentActiveYear = today.getFullYear();
        
        for (let i = 0; i < transactionData.installmentMonths; i++) {
          let instMonth = currentMonth + i;
          let instYear = currentYear;
          
          if (instMonth > 12) {
             instYear += Math.floor((instMonth - 1) / 12);
             instMonth = ((instMonth - 1) % 12) + 1;
          }
          
          let status = 'pending';
          // Si el mes/año de la cuota es menor al mes/año actual, ya se pagó en el pasado
          if (instYear < currentActiveYear || (instYear === currentActiveYear && instMonth < currentActiveMonth)) {
            status = 'paid';
          }
          
          installments.push({
            installmentNumber: i + 1,
            amount: baseAmount,
            targetCycle: `${instMonth.toString().padStart(2, '0')}-${instYear}`,
            status: status
          });
        }
        transactionData.installments = installments;
      }

      if (transactionToEdit) {
        await updateTransaction(transactionToEdit.id, transactionData);
      } else {
        await addTransaction(transactionData);
      }
      reset();
      onClose();
    } catch (error) {
      console.error("Error guardando la transacción", error);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 'bold' }}>
        {transactionToEdit ? 'Editar Movimiento' : 'Registrar Gasto o Deuda'}
      </DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={3}>
            {/* Monto */}
            <Controller
              name="amount"
              control={control}
              rules={{ required: 'Ingresa el monto' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Monto"
                  type="number"
                  fullWidth
                  InputProps={{
                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  }}
                  error={!!errors.amount}
                  helperText={errors.amount?.message}
                />
              )}
            />

            {/* Descripción */}
            <Controller
              name="description"
              control={control}
              rules={{ 
                required: 'Ingresa una descripción',
                maxLength: { value: 50, message: 'Máximo 50 caracteres' }
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Descripción"
                  fullWidth
                  error={!!errors.description}
                  helperText={errors.description?.message || 'Ej. Cena con amigos'}
                  inputProps={{ maxLength: 50 }}
                />
              )}
            />

            {/* Categoría */}
            <Controller
              name="categoryId"
              control={control}
              rules={{ required: 'Selecciona una categoría' }}
              render={({ field }) => (
                <TextField {...field} select label="Categoría" fullWidth error={!!errors.categoryId}>
                  <MenuItem value="ajuste-id" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>Ajuste</MenuItem>
                  {MOCK_CATEGORIES.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                  ))}
                </TextField>
              )}
            />

            {/* Forma de Pago */}
            <Controller
              name="paymentMethod"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <TextField {...field} select label="Forma de Pago" fullWidth>
                  <MenuItem value="cash" sx={{ fontWeight: 'bold' }}>💵 Efectivo / Débito</MenuItem>
                  {MOCK_CARDS.map((card) => (
                    <MenuItem key={card.id} value={card.id}>💳 {card.alias}</MenuItem>
                  ))}
                </TextField>
              )}
            />

            {/* Pagar a (Mes-Año) */}
            <Controller
              name="targetCycle"
              control={control}
              rules={{ 
                required: 'Ingresa el ciclo (MM-YYYY)',
                pattern: {
                  value: /^(0[1-9]|1[0-2])-\d{4}$/,
                  message: 'Formato inválido. Usa MM-YYYY'
                }
              }}
              render={({ field }) => (
                <TextField 
                  {...field} 
                  label="Ciclo Inicial / Pagar a (MM-YYYY)" 
                  fullWidth 
                  variant="outlined"
                  error={!!errors.targetCycle}
                  helperText={
                    errors.targetCycle?.message || 
                    (selectedPaymentMethod === 'cash' 
                      ? "Se descuenta inmediatamente" 
                      : "Puedes editarlo para deudas antiguas (Ej. 02-2026)")
                  }
                />
              )}
            />

            {/* Diferido (Solo Tarjetas) */}
            {selectedPaymentMethod !== 'cash' && (
              <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                <Controller
                  name="isInstallment"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <FormControlLabel
                      control={<Checkbox checked={value} onChange={onChange} color="primary" />}
                      label="¿Diferir a Meses? (Cuotas)"
                    />
                  )}
                />

                {isInstallment && (
                  <Controller
                    name="installmentMonths"
                    control={control}
                    rules={{ required: 'Ingresa los meses' }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Número de Meses"
                        type="number"
                        fullWidth
                        sx={{ mt: 2 }}
                        error={!!errors.installmentMonths}
                      />
                    )}
                  />
                )}
              </Box>
            )}

          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} color="inherit">Cancelar</Button>
          <Button type="submit" variant="contained" color="primary">Guardar Cargo</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
