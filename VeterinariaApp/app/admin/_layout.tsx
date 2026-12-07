import { Stack } from 'expo-router';

import { AdminGuard, AdminSesionProvider } from '../../components/admin/AdminSesion';

export default function AdminLayout() {
  return (
    <AdminSesionProvider>
      <AdminGuard>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />

          <Stack.Screen name="turnos/index" />
          <Stack.Screen name="turnos/nuevo" />
          <Stack.Screen name="turnos/[id]" />

          <Stack.Screen name="clientes/index" />
          <Stack.Screen name="clientes/nuevo" />
          <Stack.Screen name="clientes/[id]" />

          <Stack.Screen name="mascotas/index" />
          <Stack.Screen name="mascotas/nuevo" />
          <Stack.Screen name="mascotas/[id]" />

          <Stack.Screen name="productos/index" />
          <Stack.Screen name="productos/nuevo" />
          <Stack.Screen name="productos/[id]" />

          <Stack.Screen name="vacunaciones/index" />
          <Stack.Screen name="vacunaciones/nuevo" />
          <Stack.Screen name="vacunaciones/[id]" />

          <Stack.Screen name="vacunas/index" />
          <Stack.Screen name="vacunas/nuevo" />
          <Stack.Screen name="vacunas/[id]" />

          <Stack.Screen name="categorias/index" />
          <Stack.Screen name="categorias/nuevo" />
          <Stack.Screen name="categorias/[id]" />

          <Stack.Screen name="consultas/index" />
          <Stack.Screen name="consultas/nuevo" />
          <Stack.Screen name="consultas/[id]" />

          <Stack.Screen name="tipos-consulta/index" />
          <Stack.Screen name="tipos-consulta/nuevo" />
          <Stack.Screen name="tipos-consulta/[id]" />

          <Stack.Screen name="recetas/index" />
          <Stack.Screen name="recetas/nuevo" />
          <Stack.Screen name="recetas/[id]/index" />
          <Stack.Screen name="recetas/[id]/detalles/nuevo" />
          <Stack.Screen name="recetas/[id]/detalles/[idDetalle]" />

          <Stack.Screen name="tipos-servicio/index" />
          <Stack.Screen name="tipos-servicio/nuevo" />
          <Stack.Screen name="tipos-servicio/[id]" />

          <Stack.Screen name="servicios-realizados/index" />
          <Stack.Screen name="servicios-realizados/nuevo" />
          <Stack.Screen name="servicios-realizados/[id]" />

          <Stack.Screen name="proveedores/index" />
          <Stack.Screen name="proveedores/nuevo" />
          <Stack.Screen name="proveedores/[id]" />

          <Stack.Screen name="compras/index" />
          <Stack.Screen name="compras/nuevo" />
          <Stack.Screen name="compras/[id]/index" />
          <Stack.Screen name="compras/[id]/detalles/nuevo" />
          <Stack.Screen name="compras/[id]/detalles/[idDetalle]" />

          <Stack.Screen name="gastos/index" />
          <Stack.Screen name="gastos/nuevo" />
          <Stack.Screen name="gastos/[id]" />

          <Stack.Screen name="ventas/index" />
          <Stack.Screen name="ventas/[id]" />

          <Stack.Screen name="cargos/index" />
          <Stack.Screen name="cargos/nuevo" />
          <Stack.Screen name="cargos/[id]" />

          <Stack.Screen name="empleados/index" />
          <Stack.Screen name="empleados/nuevo" />
          <Stack.Screen name="empleados/[id]" />
          <Stack.Screen name="empleados/[id]/contrataciones/index" />
          <Stack.Screen name="empleados/[id]/contrataciones/nuevo" />
          <Stack.Screen
            name="empleados/[id]/contrataciones/[idContratacion]"
          />

          <Stack.Screen name="usuarios/index" />
          <Stack.Screen name="usuarios/nuevo" />
          <Stack.Screen name="usuarios/[id]" />

          <Stack.Screen name="recepcion/index" />
          <Stack.Screen name="veterinario/index" />
        </Stack>
      </AdminGuard>
    </AdminSesionProvider>
  );
}
