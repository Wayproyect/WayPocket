import React, { useState, useMemo } from 'react';
import { Box, Typography, Paper, IconButton, List, ListItem, ListItemText, Divider, Chip, Stack, Select, MenuItem, Tabs, Tab } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { useFirestore } from '../hooks/useFirestore';
import AddTransactionModal from '../components/AddTransactionModal';

export default function TransactionsHistory() {
  const { data: transactions, deleteDocument, loading } = useFirestore('transactions');
  const { data: categories } = useFirestore('categories');
  const { data: cards } = useFirestore('creditCards');

  const [tabIndex, setTabIndex] = useState(0); // 0 = Mes, 1 = Diferidos
  const [selectedCycle, setSelectedCycle] = useState(() => {
    const today = new Date();
    return `${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getFullYear()}`;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [transactionToEdit, setTransactionToEdit] = useState(null);

  const handleEdit = (tx) => {
    setTransactionToEdit(tx);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setTransactionToEdit(null);
    setIsModalOpen(false);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount || 0);
  };

  // Build a list of available cycles from transactions to populate the Select
  const availableCycles = useMemo(() => {
    if (!transactions) return [];
    const cycles = new Set();
    transactions.forEach(tx => {
      const txDate = tx.date?.toDate ? tx.date.toDate() : new Date();
      const txCycle = `${(txDate.getMonth() + 1).toString().padStart(2, '0')}-${txDate.getFullYear()}`;
      cycles.add(txCycle);
    });
    // Ensure current cycle is always an option even if no transactions exist
    const today = new Date();
    const current = `${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getFullYear()}`;
    cycles.add(current);

    return Array.from(cycles).sort((a, b) => {
      const [mA, yA] = a.split('-').map(Number);
      const [mB, yB] = b.split('-').map(Number);
      if (yA !== yB) return yB - yA;
      return mB - mA;
    });
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    if (!transactions) return [];

    const catDict = {};
    if (categories) {
      categories.forEach(c => catDict[c.id] = c.name);
    }
    catDict['ajuste-id'] = 'Ajuste';

    const cardDict = {};
    if (cards) {
      cards.forEach(c => cardDict[c.id] = c.alias);
    }

    // Tab 0: Mes a Mes (Todas las txs creadas en el selectedCycle, excluyendo diferidos puros si se desea)
    let filtered = [];

    if (tabIndex === 0) {
      filtered = transactions.filter(tx => {
        const txDate = tx.date?.toDate ? tx.date.toDate() : new Date();
        const txCycle = `${(txDate.getMonth() + 1).toString().padStart(2, '0')}-${txDate.getFullYear()}`;
        return txCycle === selectedCycle && !tx.isInstallment;
      });
    } else {
      // Tab 1: Diferidos
      filtered = transactions.filter(tx => tx.isInstallment);
    }

    // Sort by date desc
    filtered.sort((a, b) => {
      const dateA = a.date?.toDate ? a.date.toDate() : new Date(0);
      const dateB = b.date?.toDate ? b.date.toDate() : new Date(0);
      return dateB - dateA;
    });

    return filtered.map(tx => ({
      ...tx,
      categoryName: catDict[tx.categoryId] || 'Otros',
      paymentMethodName: tx.paymentMethod === 'cash' ? 'Efectivo' : (cardDict[tx.paymentMethod] || 'Tarjeta')
    }));

  }, [transactions, categories, cards, tabIndex, selectedCycle]);

  if (loading) return <Box sx={{ p: 4, textAlign: 'center' }}><Typography>Cargando Movimientos...</Typography></Box>;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 800, margin: '0 auto', pb: 10 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
        Historial de Movimientos
      </Typography>

      <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabIndex} onChange={(e, val) => setTabIndex(val)} variant="fullWidth">
          <Tab label="Mes a Mes" />
          <Tab label="Pagos Diferidos" />
        </Tabs>

        {tabIndex === 0 && (
          <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="body2" fontWeight="bold">Ver mes:</Typography>
            <Select
              size="small"
              value={selectedCycle}
              onChange={(e) => setSelectedCycle(e.target.value)}
              sx={{ minWidth: 150 }}
            >
              {availableCycles.map(cycle => (
                <MenuItem key={cycle} value={cycle}>{cycle}</MenuItem>
              ))}
            </Select>
          </Box>
        )}

        <List sx={{ p: 0 }}>
          {filteredTransactions.length === 0 && (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">No hay movimientos para mostrar.</Typography>
            </Box>
          )}
          {filteredTransactions.map((tx) => {
            const dateStr = tx.date?.toDate ? tx.date.toDate().toLocaleDateString('es-MX', { day: '2-digit', month: 'short' }) : '';
            return (
              <React.Fragment key={tx.id}>
                <ListItem 
                  sx={{ py: 2 }}
                  secondaryAction={
                    <Stack direction="row" spacing={1}>
                      <IconButton edge="end" onClick={() => handleEdit(tx)} color="primary">
                        <EditIcon />
                      </IconButton>
                      <IconButton edge="end" onClick={() => deleteDocument(tx.id)} color="error">
                        <DeleteIcon />
                      </IconButton>
                    </Stack>
                  }
                >
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography fontWeight="bold">{tx.description || tx.categoryName}</Typography>
                        {tx.isInstallment && (
                          <Chip label={`${tx.installmentMonths} Meses`} size="small" color="secondary" variant="outlined" />
                        )}
                      </Box>
                    }
                    secondary={
                      <Typography variant="body2" component="span" display="block" color="text.secondary">
                        {dateStr} • {tx.categoryName} • Pago: {tx.paymentMethodName}
                      </Typography>
                    }
                  />
                  <Box sx={{ pr: 6, textAlign: 'right' }}>
                    <Typography variant="subtitle1" fontWeight="bold" color={tx.paymentMethod === 'cash' ? 'error.main' : 'warning.main'}>
                      {formatCurrency(tx.amount)}
                    </Typography>
                    {!tx.isInstallment && tx.paymentMethod !== 'cash' && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Pagar a: {tx.targetCycle}
                      </Typography>
                    )}
                  </Box>
                </ListItem>
                <Divider />
              </React.Fragment>
            );
          })}
        </List>
      </Paper>

      {/* Edit Modal */}
      {isModalOpen && (
        <AddTransactionModal 
          open={isModalOpen} 
          onClose={handleCloseModal} 
          transactionToEdit={transactionToEdit} 
        />
      )}
    </Box>
  );
}
