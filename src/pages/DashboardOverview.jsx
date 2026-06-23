import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Paper, Grid, Card, CardContent, CardActionArea,
  Dialog, AppBar, Toolbar, IconButton, List, ListItem, ListItemText,
  Divider, Chip, Stack, useTheme
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useFirestore } from '../hooks/useFirestore';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#a05195'];

export default function DashboardOverview() {
  const { currentUser } = useAuth();
  const theme = useTheme();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: transactions, loading: loadingTx } = useFirestore('transactions');
  const { data: incomeSources, loading: loadingIncomes } = useFirestore('incomeSources');
  const { data: categories, loading: loadingCat } = useFirestore('categories');

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount || 0);
  };

  // Cálculo de datos reales
  const dashboardData = useMemo(() => {
    if (!transactions || !incomeSources || !categories) return null;

    const today = new Date();
    const currentMonthStr = (today.getMonth() + 1).toString().padStart(2, '0');
    const currentYearStr = today.getFullYear().toString();
    const currentCycle = `${currentMonthStr}-${currentYearStr}`;

    let totalMonthlyIncome = 0;
    incomeSources.forEach(inc => {
      const amt = parseFloat(inc.amount) || 0;
      switch (inc.period) {
        case 'diario': totalMonthlyIncome += amt * 30; break;
        case 'semanal': totalMonthlyIncome += amt * 4; break;
        case 'decenal': totalMonthlyIncome += amt * 3; break;
        case 'quincenal': totalMonthlyIncome += amt * 2; break;
        case 'mensual': totalMonthlyIncome += amt; break;
        case 'anual': totalMonthlyIncome += amt / 12; break;
        default: totalMonthlyIncome += amt;
      }
    });

    let upcomingDebtsTotal = 0;
    let totalDebts = 0;
    let cashExpensesThisMonth = 0;

    const computedInstallments = [];
    const computedRegularDebts = [];
    const expensesByCategoryMap = {};

    const categoryDict = {};
    categories.forEach(c => { categoryDict[c.id] = c.name; });
    categoryDict['ajuste-id'] = 'Ajuste';

    transactions.forEach(tx => {
      const amt = parseFloat(tx.amount) || 0;
      const catName = categoryDict[tx.categoryId] || 'Otros';

      if (tx.paymentMethod === 'cash') {
        // Asumimos que los gastos en efectivo cuentan para el mes en el que se registraron
        const txDate = tx.date?.toDate ? tx.date.toDate() : new Date();
        const txCycle = `${(txDate.getMonth() + 1).toString().padStart(2, '0')}-${txDate.getFullYear()}`;

        if (txCycle === currentCycle) {
          cashExpensesThisMonth += amt;
          if (catName !== 'Ajuste') {
            expensesByCategoryMap[catName] = (expensesByCategoryMap[catName] || 0) + amt;
          }
        }
      } else {
        // Tarjeta de Crédito
        if (tx.isInstallment && tx.installments) {
          let instRemainingAmt = 0;
          let instRemainingMonths = 0;
          let addedToExpensesThisMonth = false;

          tx.installments.forEach(inst => {
            if (inst.status === 'pending') {
              instRemainingAmt += inst.amount;
              instRemainingMonths++;
              totalDebts += inst.amount;

              if (inst.targetCycle === currentCycle) {
                upcomingDebtsTotal += inst.amount;
                if (catName !== 'Ajuste') {
                  expensesByCategoryMap[catName] = (expensesByCategoryMap[catName] || 0) + inst.amount;
                }
                addedToExpensesThisMonth = true;
              }
            }
          });

          if (instRemainingMonths > 0) {
            computedInstallments.push({
              id: tx.id,
              description: catName + ' (Diferido)',
              remainingAmount: instRemainingAmt,
              remainingMonths: instRemainingMonths,
              monthlyPayment: tx.amount / tx.installmentMonths
            });
          }
        } else {
          // Regular (1 solo pago)
          if (tx.status !== 'paid') {
            totalDebts += amt;
            if (tx.targetCycle === currentCycle) {
              upcomingDebtsTotal += amt;
              if (catName !== 'Ajuste') {
                expensesByCategoryMap[catName] = (expensesByCategoryMap[catName] || 0) + amt;
              }
              computedRegularDebts.push({
                id: tx.id,
                description: catName + ' (1 Pago)',
                amount: amt,
                dueDate: tx.targetCycle
              });
            } else {
              computedRegularDebts.push({
                id: tx.id,
                description: catName + ' (Próx. Ciclo)',
                amount: amt,
                dueDate: tx.targetCycle
              });
            }
          }
        }
      }
    });

    const availableIncome = totalMonthlyIncome - upcomingDebtsTotal - cashExpensesThisMonth;

    const expensesByCategory = Object.keys(expensesByCategoryMap).map(key => ({
      name: key,
      value: expensesByCategoryMap[key]
    })).filter(item => item.value > 0);

    return {
      availableIncome,
      upcomingDebtsTotal,
      totalDebts,
      installments: computedInstallments,
      regularDebts: computedRegularDebts,
      expensesByCategory
    };
  }, [transactions, incomeSources, categories]);

  if (loadingTx || loadingIncomes || loadingCat || !dashboardData) {
    return <Box sx={{ p: 4, textAlign: 'center' }}><Typography>Cargando Dashboard...</Typography></Box>;
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, margin: '0 auto' }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ mb: 4, color: 'text.primary' }}>
        Resumen Financiero
      </Typography>

      <Grid container spacing={3}>
        {/* INGRESO DISPONIBLE CARD */}
        <Grid item xs={12} md={6}>
          <Card
            elevation={0}
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              color: 'primary.contrastText',
              borderRadius: 4,
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography variant="subtitle1" sx={{ opacity: 0.8, mb: 1 }}>
                Proximo disponible
              </Typography>
              <Typography variant="h3" fontWeight="bold" sx={{ mb: 2 }}>
                {formatCurrency(dashboardData.availableIncome)}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Despues de deducciones.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* RESUMEN DE DEUDAS */}
        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardActionArea onClick={handleOpenModal} sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6" fontWeight="bold" color="error.main">
                    Próximos pagos
                  </Typography>
                  <ArrowForwardIosIcon color="action" fontSize="small" />
                </Stack>
                <Typography variant="h4" fontWeight="bold" mb={1}>
                  {formatCurrency(dashboardData.upcomingDebtsTotal)}
                </Typography>

                <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Incluye Pagos a Cuotas:
                  </Typography>
                  {dashboardData.installments.slice(0, 2).map((inst) => (
                    <Box key={inst.id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2">{inst.description} ({inst.remainingMonths} meses)</Typography>
                      <Typography variant="body2" fontWeight="medium">{formatCurrency(inst.monthlyPayment)}</Typography>
                    </Box>
                  ))}
                  {dashboardData.installments.length === 0 && (
                    <Typography variant="body2" color="text.secondary">No tienes pagos a cuotas activos.</Typography>
                  )}
                </Box>

                <Box sx={{ mt: 'auto', pt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Deuda Total Acumulada:</Typography>
                  <Typography variant="body2" fontWeight="bold">{formatCurrency(dashboardData.totalDebts)}</Typography>
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        </Grid>

        {/* GRAFICA DE CATEGORIAS */}
        <Grid item xs={12}>
          <Card elevation={0} sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" mb={3}>
                Distribución de Gastos (Mes Actual)
              </Typography>
              <Box sx={{ width: '100%', height: 300 }}>
                {dashboardData.expensesByCategory.length === 0 ? (
                  <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="text.secondary">No hay gastos registrados este mes.</Typography>
                  </Box>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dashboardData.expensesByCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {dashboardData.expensesByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip formatter={(value) => formatCurrency(value)} />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* MODAL DETALLE DE DEUDAS */}
      <Dialog fullScreen open={isModalOpen} onClose={handleCloseModal}>
        <AppBar sx={{ position: 'relative', bgcolor: 'background.paper', color: 'text.primary', elevation: 0, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={handleCloseModal} aria-label="close">
              <CloseIcon />
            </IconButton>
            <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div" fontWeight="bold">
              Desglose de Deudas
            </Typography>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 800, margin: '0 auto', width: '100%' }}>
          <Typography variant="h5" fontWeight="bold" gutterBottom color="error.main">
            Próximos a Vencer ({formatCurrency(dashboardData.upcomingDebtsTotal)})
          </Typography>
          <List sx={{ mb: 4 }}>
            {dashboardData.regularDebts.length === 0 && (
              <Typography color="text.secondary">No tienes deudas regulares.</Typography>
            )}
            {dashboardData.regularDebts.map((debt) => (
              <React.Fragment key={debt.id}>
                <ListItem>
                  <ListItemText
                    primary={debt.description}
                    secondary={`Vence: ${debt.dueDate}`}
                  />
                  <Typography variant="subtitle1" fontWeight="bold">
                    {formatCurrency(debt.amount)}
                  </Typography>
                </ListItem>
                <Divider />
              </React.Fragment>
            ))}
          </List>

          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Pagos a Cuotas
          </Typography>
          <List>
            {dashboardData.installments.length === 0 && (
              <Typography color="text.secondary">No tienes compras a meses sin intereses.</Typography>
            )}
            {dashboardData.installments.map((inst) => (
              <React.Fragment key={inst.id}>
                <ListItem sx={{ flexDirection: 'column', alignItems: 'stretch', py: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="subtitle1" fontWeight="bold">{inst.description}</Typography>
                    <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
                      {formatCurrency(inst.monthlyPayment)} / mes
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1}>
                    <Chip label={`Faltan ${inst.remainingMonths} meses`} size="small" color="secondary" variant="outlined" />
                    <Chip label={`Saldo Restante: ${formatCurrency(inst.remainingAmount)}`} size="small" variant="outlined" />
                  </Stack>
                </ListItem>
                <Divider />
              </React.Fragment>
            ))}
          </List>
        </Box>
      </Dialog>
    </Box>
  );
}
