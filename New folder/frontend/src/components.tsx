import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Toolbar,
  Typography,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import React from 'react';
import { useOptimistic, useTransition, useState } from 'react';
import { useAuth } from './auth';
import { useKyc } from './kycStore';
import type { KycApplication, KycStatus, UserRole } from './types';

type OptimisticStatus = { id: string; status: KycStatus };

type View = { type: 'list' } | { type: 'detail'; id: string } | { type: 'create' };

export function AppShell() {
  const { user, logout, login } = useAuth();
  const [view, setView] = useState<View>({ type: 'list' });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <LoginForm onLogin={login} />
      </div>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', width: '100%', bgcolor: 'background.default' }}>
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            KYC Document Validation
          </Typography>
          <Typography variant="body2" sx={{ mr: 2 }} color="text.secondary">
            {user.username} ({user.role})
          </Typography>
          <Button color="primary" variant="outlined" size="small" onClick={logout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Container disableGutters maxWidth={false} className="page-container">
        <header>
          <h1 className="page-title">KYC Applications</h1>
          <p className="page-subtitle">List and review applications.</p>
        </header>
        {view.type === 'list' && (
          <KycList
            onOpenDetail={(id) => setView({ type: 'detail', id })}
            onOpenCreate={() => setView({ type: 'create' })}
          />
        )}
        {view.type === 'detail' && (
          <KycDetail id={view.id} onBack={() => setView({ type: 'list' })} />
        )}
        {view.type === 'create' && (
          <KycForm onCreated={() => setView({ type: 'list' })} onCancel={() => setView({ type: 'list' })} />
        )}
      </Container>
    </Box>
  );
}

function LoginForm({
  onLogin,
  ref,
}: {
  onLogin: (username: string, role: UserRole) => void;
  ref?: React.Ref<HTMLFormElement>;
}) {
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<UserRole>('employee');
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    startTransition(() => {
      onLogin(username.trim(), role);
    });
  };

  return (
    <Paper className="card w-full max-w-sm p-5">
      <Typography variant="h6" sx={{ mb: 1 }}>
        Login
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Enter username and choose role.
      </Typography>
      <Box component="form" ref={ref} onSubmit={handleSubmit}>
        <Stack spacing={2}>
          <TextField
            label="Username"
            fullWidth
            size="small"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isPending}
          />
          <FormControl fullWidth size="small">
            <InputLabel id="role-label">Role</InputLabel>
            <Select
              labelId="role-label"
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              disabled={isPending}
            >
              <MenuItem value="employee">Employee</MenuItem>
              <MenuItem value="supervisor">Supervisor</MenuItem>
            </Select>
          </FormControl>
          <Button type="submit" variant="contained" fullWidth disabled={isPending}>
            {isPending ? 'Signing in…' : 'Enter'}
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}

function StatusChip({ item }: { item: KycApplication }) {
  let color: 'default' | 'success' | 'error' | 'warning' = 'default';
  let label: string = item.status;
  if (item.status === 'approved') {
    color = 'success';
  } else if (item.status === 'rejected') {
    color = 'error';
  } else if (item.status === 'pending_supervisor') {
    color = 'warning';
    label = 'pending supervisor';
  }
  return <Chip label={label} color={color} size="small" />;
}

function KycList({
  onOpenDetail,
  onOpenCreate,
}: {
  onOpenDetail: (id: string) => void;
  onOpenCreate: () => void;
}) {
  const { user } = useAuth();
  const {
    filtered,
    search,
    setSearch,
    countryFilter,
    setCountryFilter,
    statusFilter,
    setStatusFilter,
    approve,
    reject,
  } = useKyc();

  const [optimisticList, addOptimistic] = useOptimistic(
    filtered,
    (state: KycApplication[], patch: OptimisticStatus) =>
      state.map((item) =>
        item.id === patch.id ? { ...item, status: patch.status } : item,
      ),
  );
  const [isFilterPending, startFilterTransition] = useTransition();

  const countries = Array.from(new Set(filtered.map((i) => i.document_country))).sort();

  const handleSearch = (value: string) => {
    startFilterTransition(() => setSearch(value));
  };
  const handleCountry = (value: string) => {
    startFilterTransition(() => setCountryFilter(value));
  };
  const handleStatus = (value: KycStatus | 'all') => {
    startFilterTransition(() => setStatusFilter(value));
  };

  return (
    <Stack spacing={2} sx={{ width: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
        <Typography variant="subtitle1" fontWeight={600}>
          Applications
        </Typography>
        <Button variant="contained" size="small" onClick={onOpenCreate}>
          New application
        </Button>
      </Stack>

      <Paper sx={{ p: 2, width: '100%' }} className="card">
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ width: '100%' }}>
          <TextField
            label="Search"
            fullWidth
            size="small"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Username, name, OCR…"
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel id="country-filter-label">Country</InputLabel>
            <Select
              labelId="country-filter-label"
              label="Country"
              value={countryFilter}
              onChange={(e) => handleCountry(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              {countries.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="status-filter-label">Status</InputLabel>
            <Select
              labelId="status-filter-label"
              label="Status"
              value={statusFilter}
              onChange={(e) => handleStatus(e.target.value as KycStatus | 'all')}
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="new">New</MenuItem>
              <MenuItem value="approved">Approved</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
              <MenuItem value="pending_supervisor">Pending supervisor</MenuItem>
            </Select>
          </FormControl>
          {isFilterPending && (
            <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
              Updating…
            </Typography>
          )}
        </Stack>
      </Paper>

      <Paper sx={{ width: '100%', overflow: 'hidden' }} className="card">
        <Table size="small" sx={{ width: '100%' }}>
          <TableHead>
            <TableRow>
              <TableCell>Username</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Country</TableCell>
              <TableCell>Deposited (USD)</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {optimisticList.map((item) => (
              <TableRow
                key={item.id}
                hover
                sx={{
                  cursor: 'pointer',
                  bgcolor: item.status === 'pending_supervisor' ? 'rgba(255, 193, 7, 0.12)' : undefined,
                }}
                onClick={() => onOpenDetail(item.id)}
              >
                <TableCell>{item.username}</TableCell>
                <TableCell>
                  {item.first_name} {item.last_name}
                </TableCell>
                <TableCell>{item.document_country}</TableCell>
                <TableCell>{item.deposited.toLocaleString()}</TableCell>
                <TableCell>
                  <StatusChip item={item} />
                </TableCell>
                <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button
                      size="small"
                      variant="outlined"
                      color="success"
                      onClick={() => {
                        addOptimistic({ id: item.id, status: 'approved' });
                        approve(item.id);
                      }}
                    >
                      Approve
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      variant="outlined"
                      onClick={() => {
                        const nextStatus: KycStatus =
                          user?.role === 'employee' && item.deposited > 10000
                            ? 'pending_supervisor'
                            : 'rejected';
                        addOptimistic({ id: item.id, status: nextStatus });
                        reject(item.id);
                      }}
                    >
                      Reject
                    </Button>
                    {user?.role === 'supervisor' && item.status === 'pending_supervisor' && (
                      <Button size="small" variant="contained" onClick={() => onOpenDetail(item.id)}>
                        Validate
                      </Button>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}

function KycDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const { user } = useAuth();
  const { items, approve, reject, validate } = useKyc();
  const item = items.find((i) => i.id === id);

  if (!item) {
    return (
      <Stack spacing={2}>
        <Button onClick={onBack}>Back to list</Button>
        <Typography>Application not found.</Typography>
      </Stack>
    );
  }

  const canValidate = user?.role === 'supervisor' && item.status === 'pending_supervisor';

  return (
    <Stack spacing={2}>
      <Button onClick={onBack} size="small">
        ← Back to list
      </Button>
      <Paper sx={{ p: 3 }} className="card">
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Application detail</Typography>
            <StatusChip item={item} />
          </Stack>
          <Typography variant="body2">
            <strong>Username:</strong> {item.username}
          </Typography>
          <Typography variant="body2">
            <strong>Name:</strong> {item.first_name} {item.last_name}
          </Typography>
          <Typography variant="body2">
            <strong>Country:</strong> {item.document_country}
          </Typography>
          <Typography variant="body2">
            <strong>Deposited:</strong> ${item.deposited.toLocaleString()}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            OCR text
          </Typography>
          <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }} component="pre">
              {item.document_image_ocr}
            </Typography>
          </Paper>
          <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
            <Button size="small" variant="outlined" color="success" onClick={() => approve(item.id)}>
              Approve
            </Button>
            <Button size="small" variant="outlined" color="error" onClick={() => reject(item.id)}>
              Reject
            </Button>
            {canValidate && (
              <>
                <Button size="small" variant="contained" color="success" onClick={() => validate(item.id, true)}>
                  Validate (override)
                </Button>
                <Button size="small" variant="contained" color="error" onClick={() => validate(item.id, false)}>
                  Confirm rejection
                </Button>
              </>
            )}
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  );
}

function KycForm({
  onCreated,
  onCancel,
}: {
  onCreated: () => void;
  onCancel: () => void;
}) {
  const { create } = useKyc();
  const [isPending, startSubmitTransition] = useTransition();
  const [form, setForm] = useState({
    username: '',
    first_name: '',
    last_name: '',
    document_country: '',
    document_image_ocr: '',
    deposited: '',
  });

  const handleChange = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.first_name || !form.last_name || !form.document_country) return;
    const deposited = Number(form.deposited || '0');
    const payload: Omit<KycApplication, 'id' | 'status'> = {
      username: form.username,
      first_name: form.first_name,
      last_name: form.last_name,
      document_country: form.document_country,
      document_image_ocr: form.document_image_ocr,
      deposited,
    };
    startSubmitTransition(() => {
      create(payload);
      onCreated();
    });
  };

  return (
    <Paper sx={{ p: 3, maxWidth: 560 }} className="card">
      <Typography variant="h6" sx={{ mb: 1 }}>
        New application
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Fill in the applicant details.
      </Typography>
      <Box component="form" onSubmit={handleSubmit}>
        <Stack spacing={2}>
          <TextField
            label="Username"
            size="small"
            fullWidth
            value={form.username}
            onChange={handleChange('username')}
            disabled={isPending}
          />
          <TextField
            label="First name"
            size="small"
            fullWidth
            value={form.first_name}
            onChange={handleChange('first_name')}
            disabled={isPending}
          />
          <TextField
            label="Last name"
            size="small"
            fullWidth
            value={form.last_name}
            onChange={handleChange('last_name')}
            disabled={isPending}
          />
          <TextField
            label="Document country"
            size="small"
            fullWidth
            value={form.document_country}
            onChange={handleChange('document_country')}
            disabled={isPending}
          />
          <TextField
            label="Deposited (USD)"
            type="number"
            size="small"
            fullWidth
            value={form.deposited}
            onChange={handleChange('deposited')}
            disabled={isPending}
          />
          <TextField
            label="OCR text"
            multiline
            minRows={3}
            size="small"
            fullWidth
            value={form.document_image_ocr}
            onChange={handleChange('document_image_ocr')}
            disabled={isPending}
          />
          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button onClick={onCancel} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={isPending}>
              {isPending ? 'Saving…' : 'Save'}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Paper>
  );
}

