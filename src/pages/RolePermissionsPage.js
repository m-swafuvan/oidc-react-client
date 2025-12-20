import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Box, Typography, FormControl, InputLabel, Select, MenuItem, Button, Stack, List, ListItem, ListItemText } from '@mui/material';

export default function RolePermissionsPage() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [roleId, setRoleId] = useState('');
  const [rolePerms, setRolePerms] = useState([]);

  useEffect(() => {
    (async () => {
      const r = await api.get('/roles');
      const p = await api.get('/permissions');
      setRoles(r.data);
      setPermissions(p.data);
    })();
  }, []);

  const loadRolePerms = async (rid) => {
    const res = await api.get(`/rolepermissions/role/${rid}`);
    setRolePerms(res.data);
  };

  const addPermission = async (pid) => {
    await api.post('/rolepermissions', { roleId, permissionId: pid });
    loadRolePerms(roleId);
  };

  const removePermission = async (pid) => {
    await api.delete(`/rolepermissions/${roleId}/${pid}`);
    loadRolePerms(roleId);
  };

  return (
    <Box>
      <Typography variant="h5" mb={2}>Role ↔ Permissions</Typography>
      <Stack direction="row" spacing={2} mb={2}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Role</InputLabel>
          <Select value={roleId} label="Role" onChange={e=>{ setRoleId(e.target.value); loadRolePerms(e.target.value); }}>
            {roles.map(r => <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>)}
          </Select>
        </FormControl>
      </Stack>

      {roleId && (
        <Stack direction="row" spacing={4}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1">Available Permissions</Typography>
            <List>
              {permissions.filter(p => !rolePerms.some(rp => rp.permissionId === p.permissionId))
                .map(p => (
                  <ListItem key={p.permissionId} secondaryAction={<Button onClick={() => addPermission(p.permissionId)}>Add</Button>}>
                    <ListItemText primary={p.code} secondary={p.description} />
                  </ListItem>
              ))}
            </List>
          </Box>

          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1">Assigned Permissions</Typography>
            <List>
              {rolePerms.map(p => (
                <ListItem key={p.permissionId} secondaryAction={<Button color="error" onClick={() => removePermission(p.permissionId)}>Remove</Button>}>
                  <ListItemText primary={p.permission.code} secondary={p.permission.description} />
                </ListItem>
              ))}
            </List>
          </Box>
        </Stack>
      )}
    </Box>
  );
}
