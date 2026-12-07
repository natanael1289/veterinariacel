/* eslint-disable react-hooks/set-state-in-effect -- el formulario se hidrata con los datos del servidor */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminButton from '../AdminButton';
import AdminErrorState from '../AdminErrorState';
import AdminField from '../AdminField';
import AdminHeader from '../AdminHeader';
import AdminLoading from '../AdminLoading';
import AdminScreen from '../AdminScreen';
import AdminSelect from '../AdminSelect';
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import { obtenerClientes } from '../../../services/clienteService';
import { obtenerEmpleados } from '../../../services/empleadoService';
import {
  actualizarUsuario,
  crearUsuario,
  obtenerUsuarioPorId,
  obtenerUsuarios,
} from '../../../services/usuarioService';
import type { Cliente } from '../../../models/cliente';
import type { Empleado } from '../../../models/empleado';
import type { UsuarioAdmin } from '../../../models/usuario';
import { ROLES_USUARIO } from '../../../models/usuario';
import { AdminStyles, Colors } from '../../../styles';
import {
  puedeCrear,
  puedeEditar,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
  idEmpleadoInicial?: number;
  rolInicial?: string;
}

interface DatosFormulario {
  usuario: UsuarioAdmin | null;
  usuarios: UsuarioAdmin[];
  empleados: Empleado[];
  clientes: Cliente[];
}

const ROLES_EMPLEADO = ['Empleado', 'Recepcionista', 'Veterinario'];

const ROLES_CREACION = [...ROLES_USUARIO];

function esRolEmpleado(valor: string | null): boolean {
  return valor != null && ROLES_EMPLEADO.includes(valor);
}

export default function UsuarioForm({
  id,
  idEmpleadoInicial,
  rolInicial,
}: Props) {
  const router = useRouter();
  const { rol: rolSesion, usuario: usuarioSesion } = useAdminSesion();
  const editando = id != null;
  const autorizado = editando
    ? puedeEditar(rolSesion, 'usuarios')
    : puedeCrear(rolSesion, 'usuarios');

  const cargar = useCallback(async (): Promise<DatosFormulario> => {
    if (!autorizado) {
      return { usuario: null, usuarios: [], empleados: [], clientes: [] };
    }

    const [usuario, usuarios, empleados, clientes] = await Promise.all([
      editando && id != null
        ? obtenerUsuarioPorId(id)
        : Promise.resolve<UsuarioAdmin | null>(null),
      obtenerUsuarios(),
      obtenerEmpleados(),
      obtenerClientes(),
    ]);

    return { usuario, usuarios, empleados, clientes };
  }, [autorizado, editando, id]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [nombreUsuario, setNombreUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [rol, setRol] = useState<string | null>(
    rolInicial && ROLES_USUARIO.some((item) => item === rolInicial)
      ? rolInicial
      : 'Empleado'
  );
  const [idEmpleado, setIdEmpleado] = useState<number | null>(
    idEmpleadoInicial ?? null
  );
  const [idCliente, setIdCliente] = useState<number | null>(0);
  const [activo, setActivo] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    if (datos.usuario) {
      setNombreUsuario(datos.usuario.nombreUsuario);
      setRol(datos.usuario.rol);
      setIdEmpleado(datos.usuario.idEmpleado);
      setIdCliente(datos.usuario.idCliente ?? 0);
      setActivo(datos.usuario.activo);
      return;
    }

    if (idEmpleadoInicial != null) {
      setIdEmpleado(idEmpleadoInicial);
    }
  }, [datos, idEmpleadoInicial]);

  const cuentaActual = editando && datos?.usuario?.idUsuario === usuarioSesion?.idUsuario;
  const esAdministrador = datos?.usuario?.rol === 'Administrador';
  const rolBloqueado = esAdministrador || cuentaActual;
  const activoBloqueado = esAdministrador || cuentaActual;
  const requiereEmpleado = esRolEmpleado(rol);
  const requiereCliente = rol === 'Cliente';

  const empleadosOcupados = useMemo(() => {
    const mapa = new Set<number>();

    (datos?.usuarios ?? []).forEach((usuario) => {
      if (
        usuario.idEmpleado != null &&
        usuario.idUsuario !== datos?.usuario?.idUsuario
      ) {
        mapa.add(usuario.idEmpleado);
      }
    });

    return mapa;
  }, [datos]);

  const clientesOcupados = useMemo(() => {
    const mapa = new Set<number>();

    (datos?.usuarios ?? []).forEach((usuario) => {
      if (
        usuario.idCliente != null &&
        usuario.idUsuario !== datos?.usuario?.idUsuario
      ) {
        mapa.add(usuario.idCliente);
      }
    });

    return mapa;
  }, [datos]);

  const opcionesRol = useMemo(() => {
    const valores = new Set<string>([...ROLES_CREACION]);

    if (datos?.usuario?.rol) {
      valores.add(datos.usuario.rol);
    }

    return Array.from(valores).map((valor) => ({
      id: valor,
      etiqueta: valor,
      descripcion:
        valor === 'Administrador'
          ? 'Acceso total al panel'
          : valor === 'Cliente'
            ? 'Cuenta vinculada a un cliente'
            : 'Cuenta vinculada a un empleado',
    }));
  }, [datos]);

  const opcionesEmpleado = (datos?.empleados ?? [])
    .filter(
      (empleado) =>
        !empleadosOcupados.has(empleado.idEmpleado) ||
        empleado.idEmpleado === datos?.usuario?.idEmpleado
    )
    .map((empleado) => ({
      id: empleado.idEmpleado,
      etiqueta: `${empleado.nombre} ${empleado.apellido}`.trim(),
      descripcion: empleado.cargo,
    }));

  const opcionesCliente = [
    {
      id: 0,
      etiqueta: 'Sin vincular',
      descripcion: 'La cuenta podrá vincularse más adelante',
    },
    ...(datos?.clientes ?? [])
      .filter(
        (cliente) =>
          !clientesOcupados.has(cliente.idCliente) ||
          cliente.idCliente === datos?.usuario?.idCliente
      )
      .map((cliente) => ({
        id: cliente.idCliente,
        etiqueta: `${cliente.nombre} ${cliente.apellido}`.trim(),
        descripcion: [cliente.documento, cliente.telefono]
          .filter(Boolean)
          .join(' · '),
      })),
  ];

  const empleadoInicialOcupado =
    !editando &&
    idEmpleadoInicial != null &&
    (datos?.usuarios ?? []).some(
      (usuario) => usuario.idEmpleado === idEmpleadoInicial
    );

  const cambiarRol = (nuevoRol: string) => {
    setRol(nuevoRol);

    if (nuevoRol === 'Cliente') {
      setIdEmpleado(null);
      setIdCliente((actual) => actual ?? 0);
      return;
    }

    setIdCliente(null);

    if (nuevoRol === 'Administrador') {
      setIdEmpleado(null);
      return;
    }

    setIdEmpleado((actual) => actual ?? idEmpleadoInicial ?? null);
  };

  const guardar = async () => {
    const nuevos: Record<string, string> = {};

    if (!nombreUsuario.trim()) {
      nuevos.nombreUsuario = 'El nombre de usuario es obligatorio.';
    }

    if (nombreUsuario.trim().length > 100) {
      nuevos.nombreUsuario =
        'El nombre de usuario no puede superar los 100 caracteres.';
    }

    if (!editando && !password) {
      nuevos.password = 'La contraseña es obligatoria.';
    }

    if (password && password.length < 8) {
      nuevos.password = 'La contraseña debe tener al menos 8 caracteres.';
    }

    if (password && password !== confirmacion) {
      nuevos.confirmacion = 'Las contraseñas no coinciden.';
    }

    if (!rol) {
      nuevos.rol = 'Seleccioná un rol.';
    }

    if (requiereEmpleado && !idEmpleado) {
      nuevos.idEmpleado = 'Seleccioná el empleado que usará la cuenta.';
    }

    if (requiereEmpleado && idEmpleado && empleadosOcupados.has(idEmpleado)) {
      nuevos.idEmpleado = 'Ese empleado ya tiene una cuenta vinculada.';
    }

    if (
      requiereCliente &&
      idCliente != null &&
      idCliente > 0 &&
      clientesOcupados.has(idCliente)
    ) {
      nuevos.idCliente = 'Ese cliente ya tiene una cuenta vinculada.';
    }

    setErrores(nuevos);

    if (Object.keys(nuevos).length > 0 || !rol) {
      return;
    }

    const idEmpleadoFinal = requiereEmpleado ? idEmpleado : null;
    const idClienteFinal =
      requiereCliente && idCliente != null && idCliente > 0 ? idCliente : null;

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarUsuario(id, {
          nombreUsuario: nombreUsuario.trim(),
          passwordHash: password || null,
          rol,
          idCliente: idClienteFinal,
          idEmpleado: idEmpleadoFinal,
          activo,
        });
      } else {
        await crearUsuario({
          nombreUsuario: nombreUsuario.trim(),
          passwordHash: password,
          rol,
          idCliente: idClienteFinal,
          idEmpleado: idEmpleadoFinal,
        });
      }

      Alert.alert(
        editando ? 'Usuario actualizado' : 'Usuario creado',
        'Los datos se guardaron correctamente.',
        [{ text: 'Aceptar', onPress: () => router.back() }]
      );
    } catch (err) {
      Alert.alert(
        'No se pudo guardar',
        err instanceof Error ? err.message : 'Intentá nuevamente.'
      );
    } finally {
      setGuardando(false);
    }
  };

  if (!autorizado) {
    return (
      <AdminScreen>
        <AdminHeader
          title="Usuarios"
          eyebrow="Personal"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para gestionar usuarios." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar usuario' : 'Nuevo usuario'}
          eyebrow="Personal"
          onBack={() => router.back()}
        />
        <AdminLoading />
      </AdminScreen>
    );
  }

  if (error) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar usuario' : 'Nuevo usuario'}
          eyebrow="Personal"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar usuario' : 'Nuevo usuario'}
        subtitle="Cuenta de acceso, rol y vínculo con el personal o los clientes."
        eyebrow="Personal"
        onBack={() => router.back()}
      />

      {empleadoInicialOcupado ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            El empleado seleccionado ya tiene una cuenta vinculada. Elegí otro
            empleado o editá la cuenta existente desde el listado de usuarios.
          </Text>
        </View>
      ) : null}

      <View style={AdminStyles.formCard}>
        <AdminField
          label="Nombre de usuario *"
          value={nombreUsuario}
          onChangeText={setNombreUsuario}
          placeholder="Ej. lfernandez"
          autoCapitalize="none"
          autoCorrect={false}
          error={errores.nombreUsuario}
          editable={!guardando}
        />

        <AdminField
          label={editando ? 'Nueva contraseña' : 'Contraseña *'}
          value={password}
          onChangeText={setPassword}
          placeholder={
            editando ? 'Dejar vacío para conservar la actual' : 'Mínimo 8 caracteres'
          }
          secureTextEntry
          autoCapitalize="none"
          error={errores.password}
          helpText={
            editando
              ? 'Completá solo si querés reemplazar la contraseña actual.'
              : 'Debe tener al menos 8 caracteres.'
          }
          editable={!guardando}
        />

        <AdminField
          label={editando ? 'Confirmar nueva contraseña' : 'Confirmar contraseña *'}
          value={confirmacion}
          onChangeText={setConfirmacion}
          placeholder="Repetí la contraseña"
          secureTextEntry
          autoCapitalize="none"
          error={errores.confirmacion}
          editable={!guardando}
        />

        <AdminSelect
          label="Rol *"
          placeholder="Seleccioná el rol"
          value={rol}
          options={opcionesRol}
          onChange={cambiarRol}
          disabled={guardando || rolBloqueado}
          error={errores.rol}
        />

        {rolBloqueado ? (
          <Text style={AdminStyles.helpText}>
            {esAdministrador
              ? 'El rol de una cuenta administradora no se puede modificar.'
              : 'No podés cambiar el rol de tu propia cuenta.'}
          </Text>
        ) : null}

        {requiereEmpleado ? (
          <AdminSelect
            label="Empleado vinculado *"
            placeholder="Seleccioná el empleado"
            value={idEmpleado}
            options={opcionesEmpleado}
            onChange={setIdEmpleado}
            disabled={guardando}
            searchable
            error={errores.idEmpleado}
            emptyMessage="No hay empleados disponibles para vincular."
          />
        ) : null}

        {requiereCliente ? (
          <AdminSelect
            label="Cliente vinculado"
            placeholder="Seleccioná el cliente"
            value={idCliente ?? 0}
            options={opcionesCliente}
            onChange={setIdCliente}
            disabled={guardando}
            searchable
            error={errores.idCliente}
            emptyMessage="No hay clientes registrados."
          />
        ) : null}

        {rol === 'Administrador' ? (
          <View style={AdminStyles.infoNote}>
            <Text style={AdminStyles.infoNoteText}>
              Las cuentas administradoras no se vinculan a clientes ni a
              empleados.
            </Text>
          </View>
        ) : null}

        {editando ? (
          <View style={AdminStyles.fieldGroup}>
            <View style={AdminStyles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={AdminStyles.label}>Cuenta activa</Text>
                <Text style={AdminStyles.helpText}>
                  {activoBloqueado
                    ? 'No se puede desactivar una cuenta administradora ni tu propia cuenta.'
                    : 'Una cuenta inactiva no puede iniciar sesión.'}
                </Text>
              </View>

              <Switch
                value={activo}
                onValueChange={setActivo}
                disabled={activoBloqueado || guardando}
                trackColor={{
                  false: Colors.border,
                  true: Colors.primaryLight,
                }}
                thumbColor={activo ? Colors.primary : Colors.surface}
              />
            </View>
          </View>
        ) : null}

        <AdminButton
          label={editando ? 'Guardar cambios' : 'Crear usuario'}
          onPress={guardar}
          loading={guardando}
        />
      </View>

      <View style={AdminStyles.infoNote}>
        <Text style={AdminStyles.infoNoteText}>
          No se eliminan cuentas definitivamente. Para retirar un acceso,
          desactivá la cuenta y conservá así el historial asociado.
        </Text>
      </View>
    </AdminScreen>
  );
}
