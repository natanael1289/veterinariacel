import type { ReactNode } from 'react';
import { useRouter } from 'expo-router';

import { useAdminSesion } from './AdminSesion';
import AdminErrorState from './AdminErrorState';
import AdminHeader from './AdminHeader';
import AdminLoading from './AdminLoading';
import AdminScreen from './AdminScreen';
import { puedeVer, type ModuloAdmin } from '../../utils/adminPermissions';

interface Props {
  modulo: ModuloAdmin;
  children: ReactNode;
}

export default function AdminModuleGuard({ modulo, children }: Props) {
  const router = useRouter();
  const { rol, cargando } = useAdminSesion();

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader title="Cargando..." />
        <AdminLoading />
      </AdminScreen>
    );
  }

  if (!puedeVer(rol, modulo)) {
    return (
      <AdminScreen>
        <AdminHeader
          title="Acceso restringido"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para acceder a este módulo." />
      </AdminScreen>
    );
  }

  return <>{children}</>;
}
