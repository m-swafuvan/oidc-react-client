import { useEffect, useState } from 'react';
import api from '../api/axios';
import { DataGrid } from '@mui/x-data-grid';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';

export default function PermissionsPage() {
  const [rows, setRows] = useState([]);
  const [newPermission, setNewPermission] = useState({ code: '', description: '' });

  const load = async () => {
    const res = await api.get('/permissions');
    setRows(res.data);
  };

  const create = async () => {
    await api.post('/permissions', newPermission);
    setNewPermission({ code: '', description: '' });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/permissions/${id}`);
    load();
  };

  useEffect(() => { load(); }, []);

  const columns = [
    { field: 'code', headerName: 'Code', flex: 1 },
    { field: 'description', headerName: 'Description', flex: 1 },
    {
      field: 'actions',
      headerName: 'Actions',
      renderCell: (params) => (
        <Button color="error" onClick={() => remove(params.row.permissionId)}>Delete</Button>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h5" mb={2}>Permissions</Typography>
      <Stack direction="row" spacing={2} mb={2}>
        <TextField label="Code" value={newPermission.code} onChange={e=>setNewPermission({...newPermission, code:e.target.value})}/>
        <TextField label="Description" value={newPermission.description} onChange={e=>setNewPermission({...newPermission, description:e.target.value})}/>
        <Button variant="contained" onClick={create}>Add</Button>
      </Stack>
      <DataGrid
        rows={rows}
        columns={columns}
        getRowId={(r) => r.permissionId}
        pageSizeOptions={[5, 10, 25]}
        pagination
        autoHeight
      />
    </Box>
  );
}
