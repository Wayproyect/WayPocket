import React, { useState } from 'react';
import { 
  Box, Typography, Paper, Tabs, Tab, Card, CardContent, 
  Button, TextField, MenuItem, Stack, IconButton, useTheme,
  Dialog, DialogTitle, DialogContent, DialogActions, Grid
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlined';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CategoryIcon from '@mui/icons-material/Category';
import { useForm, Controller } from 'react-hook-form';
import { useFirestore } from '../hooks/useFirestore';

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3, px: { xs: 1, sm: 3 }, pb: 3 }}>{children}</Box>}
    </div>
  );
}

const PERIODS = [
  { value: 'diario', label: 'Diario' },
  { value: 'semanal', label: 'Semanal' },
  { value: 'decenal', label: 'Decenal (10 días)' },
  { value: 'quincenal', label: 'Quincenal (Días 1 y 15)' },
  { value: 'mensual', label: 'Mensual' },
  { value: 'anual', label: 'Anual' }
];

export default function Profile() {
  const theme = useTheme();
  const [tabIndex, setTabIndex] = useState(0);

  // Modal States
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Edit States
  const [editingIncome, setEditingIncome] = useState(null);
  const [editingCard, setEditingCard] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);

  // Firestore Subcollections
  const { data: incomes, addDocument: addIncome, deleteDocument: deleteIncome, updateDocument: updateIncome, loading: loadingIncomes } = useFirestore('incomeSources');
  const { data: cards, addDocument: addCard, deleteDocument: deleteCard, updateDocument: updateCard, loading: loadingCards } = useFirestore('creditCards');
  const { data: categories, addDocument: addCategory, deleteDocument: deleteCategory, updateDocument: updateCategory, loading: loadingCategories } = useFirestore('categories');

  const { control: controlIncome, handleSubmit: handleSubmitIncome, reset: resetIncome, formState: { errors: errorsIncome } } = useForm();
  const { control: controlCard, handleSubmit: handleSubmitCard, reset: resetCard, formState: { errors: errorsCard } } = useForm();
  const { control: controlCat, handleSubmit: handleSubmitCat, reset: resetCat, formState: { errors: errorsCat } } = useForm();

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
  };

  const renderEmptyState = (title, message, onClick) => (
    <Box sx={{ textAlign: 'center', py: 8, px: 2, bgcolor: 'background.default', borderRadius: 4, border: '1px dashed', borderColor: 'divider' }}>
      <Typography variant="h6" color="text.secondary" gutterBottom>{title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>{message}</Typography>
      <Button variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={onClick}>
        Agregar {title}
      </Button>
    </Box>
  );

  // ================= INCOMES ================= //
  const openIncomeModal = (income = null) => {
    if (income) {
      setEditingIncome(income);
      resetIncome({ alias: income.alias, amount: income.amount, period: income.period });
    } else {
      setEditingIncome(null);
      resetIncome({ alias: '', amount: '', period: 'quincenal' });
    }
    setIsIncomeModalOpen(true);
  };

  const onSaveIncome = async (data) => {
    if (editingIncome) {
      await updateIncome(editingIncome.id, data);
    } else {
      await addIncome(data);
    }
    setIsIncomeModalOpen(false);
  };

  // ================= CARDS ================= //
  const openCardModal = (card = null) => {
    if (card) {
      setEditingCard(card);
      resetCard({ alias: card.alias, limit: card.limit, cutoffDay: card.cutoffDay, paymentDay: card.paymentDay });
    } else {
      setEditingCard(null);
      resetCard({ alias: '', limit: '', cutoffDay: '', paymentDay: '' });
    }
    setIsCardModalOpen(true);
  };

  const onSaveCard = async (data) => {
    if (editingCard) {
      await updateCard(editingCard.id, data);
    } else {
      await addCard(data);
    }
    setIsCardModalOpen(false);
  };

  // ================= CATEGORIES ================= //
  const openCategoryModal = (cat = null) => {
    if (cat) {
      setEditingCategory(cat);
      resetCat({ name: cat.name });
    } else {
      setEditingCategory(null);
      resetCat({ name: '' });
    }
    setIsCategoryModalOpen(true);
  };

  const onSaveCategory = async (data) => {
    if (editingCategory) {
      await updateCategory(editingCategory.id, data);
    } else {
      await addCategory(data);
    }
    setIsCategoryModalOpen(false);
  };

  return (
    <Box sx={{ maxWidth: 700, margin: '0 auto', pb: 10 }}>
      <Paper elevation={0} sx={{ p: 4, borderRadius: 4, mb: 4, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Perfil Financiero
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Administra tus fuentes de ingreso, métodos de pago y categorías.
        </Typography>
      </Paper>

      <Paper elevation={0} sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabIndex} onChange={handleTabChange} variant="fullWidth">
            <Tab icon={<AccountBalanceWalletIcon />} iconPosition="start" label="Ingresos" />
            <Tab icon={<CreditCardIcon />} iconPosition="start" label="Tarjetas" />
            <Tab icon={<CategoryIcon />} iconPosition="start" label="Categorías" />
          </Tabs>
        </Box>

        {/* TAB 0: INGRESOS */}
        <TabPanel value={tabIndex} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight="bold">Ingresos Fijos</Typography>
            {incomes.length > 0 && (
              <Button variant="contained" size="small" startIcon={<AddCircleOutlineIcon />} onClick={() => openIncomeModal()}>
                Agregar
              </Button>
            )}
          </Box>

          {!loadingIncomes && incomes.length === 0 ? (
            renderEmptyState('Ingreso', 'Añade tu nómina o entradas de dinero recurrentes.', () => openIncomeModal())
          ) : (
            <Stack spacing={2}>
              {incomes.map(inc => (
                <Card key={inc.id} variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, '&:last-child': { pb: 2 } }}>
                    <Box>
                      <Typography variant="subtitle1" fontWeight="bold">{inc.alias || 'Ingreso'}</Typography>
                      <Typography variant="body2" color="text.secondary">Período: {inc.period}</Typography>
                    </Box>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Typography variant="h6" color="success.main" fontWeight="bold" sx={{ mr: 2 }}>
                        {formatCurrency(inc.amount)}
                      </Typography>
                      <IconButton color="primary" size="small" onClick={() => openIncomeModal(inc)}><EditIcon /></IconButton>
                      <IconButton color="error" size="small" onClick={() => deleteIncome(inc.id)}><DeleteIcon /></IconButton>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </TabPanel>

        {/* TAB 1: TARJETAS */}
        <TabPanel value={tabIndex} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight="bold">Tarjetas de Crédito</Typography>
            {cards.length > 0 && (
              <Button variant="contained" size="small" startIcon={<AddCircleOutlineIcon />} onClick={() => openCardModal()}>
                Agregar
              </Button>
            )}
          </Box>

          {!loadingCards && cards.length === 0 ? (
            renderEmptyState('Tarjeta', 'Añade tus tarjetas para controlar tus cortes y pagos.', () => openCardModal())
          ) : (
            <Stack spacing={2}>
              {cards.map(card => (
                <Card key={card.id} sx={{ 
                  borderRadius: 3, 
                  background: `linear-gradient(135deg, ${theme.palette.grey[800]} 0%, ${theme.palette.grey[900]} 100%)`,
                  color: 'common.white' 
                }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                      <Typography variant="h6" fontWeight="bold">{card.alias}</Typography>
                      <Stack direction="row" spacing={1}>
                        <IconButton size="small" sx={{ color: 'grey.400' }} onClick={() => openCardModal(card)}><EditIcon /></IconButton>
                        <IconButton size="small" sx={{ color: 'grey.400' }} onClick={() => deleteCard(card.id)}><DeleteIcon /></IconButton>
                      </Stack>
                    </Box>
                    <Grid container spacing={2}>
                      <Grid item xs={4}>
                        <Typography variant="caption" color="grey.400">Día de Corte</Typography>
                        <Typography variant="body1" fontWeight="medium">{card.cutoffDay}</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="caption" color="grey.400">Día de Pago</Typography>
                        <Typography variant="body1" fontWeight="medium">{card.paymentDay}</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="caption" color="grey.400">Límite</Typography>
                        <Typography variant="body1" fontWeight="medium">{formatCurrency(card.limit)}</Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </TabPanel>

        {/* TAB 2: CATEGORÍAS */}
        <TabPanel value={tabIndex} index={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight="bold">Categorías</Typography>
            {categories.length > 0 && (
              <Button variant="contained" size="small" startIcon={<AddCircleOutlineIcon />} onClick={() => openCategoryModal()}>
                Agregar
              </Button>
            )}
          </Box>

          {!loadingCategories && categories.length === 0 ? (
            renderEmptyState('Categoría', 'Clasifica tus gastos para mejores reportes.', () => openCategoryModal())
          ) : (
            <Stack spacing={2}>
              {[...categories].sort((a, b) => a.name.localeCompare(b.name)).map(cat => (
                <Card key={cat.id} variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography variant="subtitle1" fontWeight="bold">{cat.name}</Typography>
                    <Stack direction="row" spacing={1}>
                      <IconButton color="primary" size="small" onClick={() => openCategoryModal(cat)}><EditIcon /></IconButton>
                      <IconButton color="error" size="small" onClick={() => deleteCategory(cat.id)}><DeleteIcon /></IconButton>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </TabPanel>
      </Paper>

      {/* ================= MODALS ================= */}
      
      {/* INCOMES MODAL */}
      <Dialog open={isIncomeModalOpen} onClose={() => setIsIncomeModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle fontWeight="bold">{editingIncome ? 'Editar Ingreso' : 'Agregar Ingreso'}</DialogTitle>
        <form onSubmit={handleSubmitIncome(onSaveIncome)}>
          <DialogContent dividers>
            <Stack spacing={2}>
              <Controller
                name="alias" control={controlIncome} defaultValue=""
                render={({ field }) => <TextField {...field} label="Concepto (Ej. Nómina)" variant="outlined" fullWidth />}
              />
              <Controller
                name="amount" control={controlIncome} defaultValue="" rules={{ required: 'Monto es requerido' }}
                render={({ field }) => <TextField {...field} label="Cantidad Libre ($)" type="number" variant="outlined" fullWidth error={!!errorsIncome.amount} helperText={errorsIncome.amount?.message} />}
              />
              <Controller
                name="period" control={controlIncome} defaultValue="quincenal" rules={{ required: 'Requerido' }}
                render={({ field }) => (
                  <TextField {...field} select label="Período" variant="outlined" fullWidth>
                    {PERIODS.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                  </TextField>
                )}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setIsIncomeModalOpen(false)} color="inherit">Cancelar</Button>
            <Button type="submit" variant="contained">Guardar</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* CARDS MODAL */}
      <Dialog open={isCardModalOpen} onClose={() => setIsCardModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle fontWeight="bold">{editingCard ? 'Editar Tarjeta' : 'Agregar Tarjeta'}</DialogTitle>
        <form onSubmit={handleSubmitCard(onSaveCard)}>
          <DialogContent dividers>
            <Stack spacing={2}>
              <Controller
                name="alias" control={controlCard} defaultValue="" rules={{ required: 'Requerido' }}
                render={({ field }) => <TextField {...field} label="Banco / Alias" variant="outlined" fullWidth error={!!errorsCard.alias} helperText={errorsCard.alias?.message} />}
              />
              <Controller
                name="limit" control={controlCard} defaultValue="" rules={{ required: 'Requerido' }}
                render={({ field }) => <TextField {...field} label="Límite de Crédito ($)" type="number" variant="outlined" fullWidth error={!!errorsCard.limit} helperText={errorsCard.limit?.message} />}
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Controller
                    name="cutoffDay" control={controlCard} defaultValue=""
                    rules={{ required: 'Req', min: 1, max: 30 }}
                    render={({ field }) => <TextField {...field} label="Día Corte" type="number" variant="outlined" fullWidth error={!!errorsCard.cutoffDay} helperText={errorsCard.cutoffDay ? '1-30' : ''} />}
                  />
                </Grid>
                <Grid item xs={6}>
                  <Controller
                    name="paymentDay" control={controlCard} defaultValue=""
                    rules={{ required: 'Req', min: 1, max: 30 }}
                    render={({ field }) => <TextField {...field} label="Día Pago" type="number" variant="outlined" fullWidth error={!!errorsCard.paymentDay} helperText={errorsCard.paymentDay ? '1-30' : ''} />}
                  />
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setIsCardModalOpen(false)} color="inherit">Cancelar</Button>
            <Button type="submit" variant="contained">Guardar</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* CATEGORY MODAL */}
      <Dialog open={isCategoryModalOpen} onClose={() => setIsCategoryModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle fontWeight="bold">{editingCategory ? 'Editar Categoría' : 'Agregar Categoría'}</DialogTitle>
        <form onSubmit={handleSubmitCat(onSaveCategory)}>
          <DialogContent dividers>
            <Controller
              name="name" control={controlCat} defaultValue="" rules={{ required: 'Requerido' }}
              render={({ field }) => <TextField {...field} label="Nombre de Categoría" variant="outlined" fullWidth error={!!errorsCat.name} helperText={errorsCat.name?.message} />}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setIsCategoryModalOpen(false)} color="inherit">Cancelar</Button>
            <Button type="submit" variant="contained">Guardar</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
