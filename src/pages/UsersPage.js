import { useEffect, useState } from 'react';
import api from '../api/axios';
import { DataGrid } from '@mui/x-data-grid';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';

export default function UsersPage() {
  const [rows, setRows] = useState([]);
  const [newUser, setNewUser] = useState({ userName: '', email: '' });

  const load = async () => {
    const res = await api.get('/users');
    setRows(res.data);
  };

  const create = async () => {
    await api.post('/users', newUser);
    setNewUser({ userName: '', email: '' });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/users/${id}`);
    load();
  };

  useEffect(() => { load(); }, []);

  const columns = [
    { field: 'userName', headerName: 'Username', flex: 1, sortable: true },
    { field: 'email', headerName: 'Email', flex: 1, sortable: true },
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
      <Typography variant="h5" mb={2}>Users</Typography>
      <Stack direction="row" spacing={2} mb={2}>
        <TextField label="Username" value={newUser.userName} onChange={e=>setNewUser({...newUser, userName:e.target.value})}/>
        <TextField label="Email" value={newUser.email} onChange={e=>setNewUser({...newUser, email:e.target.value})}/>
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
