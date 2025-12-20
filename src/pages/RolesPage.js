import { useEffect, useState } from 'react';
import api from '../api/axios';
import { DataGrid } from '@mui/x-data-grid';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';

export default function RolesPage() {
  const [rows, setRows] = useState([]);
  const [newRole, setNewRole] = useState({ name: '', description: '' });

  const load = async () => {
    const res = await api.get('/roles');
    setRows(res.data);
  };

  const create = async () => {
    if (!newRole.name.trim()) return;
    await api.post('/roles', newRole);
    setNewRole({ name: '', description: '' });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/roles/${id}`);
    load();
  };

  useEffect(() => { load(); }, []);

  const columns = [
    { field: 'name', headerName: 'Role Name', flex: 1, sortable: true },
    { field: 'description', headerName: 'Description', flex: 1, sortable: true },
    {
      field: 'actions',
      headerName: 'Actions',
      sortable: false,
      renderCell: (params) => (
        <Button color="error" onClick={() => remove(params.row.id)}>Delete</Button>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h5" mb={2}>Roles</Typography>
      <Stack direction="row" spacing={2} mb={2}>
        <TextField
          label="Role Name"
          value={newRole.name}
          onChange={e => setNewRole({ ...newRole, name: e.target.value })}
        />
        <TextField
          label="Description"
          value={newRole.description}
          onChange={e => setNewRole({ ...newRole, description: e.target.value })}
        />
        <Button variant="contained" onClick={create}>Add</Button>
      </Stack>
      <DataGrid
        rows={rows}
        columns={columns}
        getRowId={(r) => r.id}
        pagination
        pageSizeOptions={[5, 10, 25]}
        initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
        autoHeight
      />
    </Box>
  );
}
