/* eslint-disable react-hooks/set-state-in-effect -- el formulario se hidrata con los datos del servidor */
import { useCallback, useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminBadge from '../AdminBadge';
import AdminButton from '../AdminButton';
import AdminErrorState from '../AdminErrorState';
import AdminField from '../AdminField';
import AdminHeader from '../AdminHeader';
import AdminLoading from '../AdminLoading';
import AdminScreen from '../AdminScreen';
import AdminSelect from '../AdminSelect';
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import { obtenerCargos } from '../../../services/cargoService';
import {
  actualizarEmpleadoConPerfil,
  crearEmpleadoConPerfil,
  obtenerEmpleadoPorId,
  obtenerPerfilVeterinario,
} from '../../../services/empleadoService';
import { obtenerUsuarios } from '../../../services/usuarioService';
import type { Cargo } from '../../../models/cargo';
import type { Empleado } from '../../../models/empleado';
import type { UsuarioAdmin } from '../../../models/usuario';
import { AdminStyles } from '../../../styles';
import {
  puedeCrear,
  puedeEditar,
  puedeVer,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

interface DatosFormulario {
  empleado: Empleado | null;
  cargos: Cargo[];
  usuarios: UsuarioAdmin[];
  especialidad: string | null;
  matricula: string | null;
}

function rolSugeridoParaCargo(cargo: string): string {
  if (cargo === 'Veterinario' || cargo === 'Recepcionista') {
    return cargo;
  }

  return 'Empleado';
}

export default function EmpleadoForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const puedeGestionarUsuarios = puedeVer(rol, 'usuarios');
  const puedeGestionarContrataciones = puedeVer(rol, 'contrataciones');
  const soloLectura = editando && !puedeEditar(rol, 'empleados');
  const autorizado = editando
    ? puedeVer(rol, 'empleados')
    : puedeCrear(rol, 'empleados');
  const puedeModificar = editando
    ? puedeEditar(rol, 'empleados')
    : puedeCrear(rol, 'empleados');

  const cargar = useCallback(async (): Promise<DatosFormulario> => {
    if (!autorizado) {
      return {
        empleado: null,
        cargos: [],
        usuarios: [],
        especialidad: null,
        matricula: null,
      };
    }

    const [empleado, cargos, usuarios] = await Promise.all([
      editando && id != null
        ? obtenerEmpleadoPorId(id)
        : Promise.resolve<Empleado | null>(null),
      puedeModificar
        ? obtenerCargos()
        : Promise.resolve<Cargo[]>([]),
      puedeGestionarUsuarios
        ? obtenerUsuarios()
        : Promise.resolve<UsuarioAdmin[]>([]),
    ]);

    let especialidad: string | null = null;
    let matricula: string | null = null;

    if (empleado?.cargo === 'Veterinario') {
      const veterinario = await obtenerPerfilVeterinario(empleado.idEmpleado);
      especialidad = veterinario?.especialidad ?? null;
      matricula = veterinario?.matricula ?? null;
    }

    return { empleado, cargos, usuarios, especialidad, matricula };
  }, [
    autorizado,
    editando,
    id,
    puedeGestionarUsuarios,
    puedeModificar,
  ]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [documento, setDocumento] = useState('');
  const [telefono, setTelefono] = useState('');
  const [mail, setMail] = useState('');
  const [cargo, setCargo] = useState<string | null>(null);
  const [cargoOriginal, setCargoOriginal] = useState('');
  const [especialidad, setEspecialidad] = useState('');
  const [matricula, setMatricula] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    if (datos.empleado) {
      setNombre(datos.empleado.nombre ?? '');
      setApellido(datos.empleado.apellido ?? '');
      setDocumento(datos.empleado.documento ?? '');
      setTelefono(datos.empleado.telefono ?? '');
      setMail(datos.empleado.mail ?? '');
      setCargo(datos.empleado.cargo);
      setCargoOriginal(datos.empleado.cargo);
      setEspecialidad(datos.especialidad ?? '');
      setMatricula(datos.matricula ?? '');
      return;
    }

    setCargo((actual) => {
      if (actual) {
        return actual;
      }

      const primerCargoActivo = datos.cargos.find((item) => item.activo);
      return primerCargoActivo?.nombre ?? null;
    });
  }, [datos]);

  const cuentaEmpleado =
    datos?.empleado != null
      ? (datos?.usuarios.find(
          (usuario) => usuario.idEmpleado === datos.empleado?.idEmpleado
        ) ?? null)
      : null;

  const cargosDisponibles = (datos?.cargos ?? []).filter((item) => item.activo);
  const hayCargosActivos = cargosDisponibles.length > 0;
  const cargoBloqueado =
    editando &&
    (cargoOriginal === 'Veterinario' || cuentaEmpleado != null);

  const opcionesCargo = (() => {
    if (!editando) {
      return cargosDisponibles.map((item) => ({
        id: item.nombre,
        etiqueta: item.nombre,
        descripcion: item.descripcion,
      }));
    }

    const opciones = new Map<
      string,
      { id: string; etiqueta: string; descripcion?: string | null }
    >();

    if (cargoOriginal) {
      opciones.set(cargoOriginal, {
        id: cargoOriginal,
        etiqueta: cargoOriginal,
        descripcion: 'Cargo actual',
      });
    }

    if (!cargoBloqueado) {
      cargosDisponibles
        .filter(
          (item) =>
            item.nombre !== cargoOriginal && item.nombre !== 'Veterinario'
        )
        .forEach((item) => {
          opciones.set(item.nombre, {
            id: item.nombre,
            etiqueta: item.nombre,
            descripcion: item.descripcion,
          });
        });
    }

    return Array.from(opciones.values());
  })();

  const esVeterinario = cargo === 'Veterinario';

  const guardar = async () => {
    const nuevos: Record<string, string> = {};

    if (!nombre.trim()) {
      nuevos.nombre = 'El nombre es obligatorio.';
    }

    if (!apellido.trim()) {
      nuevos.apellido = 'El apellido es obligatorio.';
    }

    if (!telefono.trim()) {
      nuevos.telefono = 'El teléfono es obligatorio.';
    }

    if (mail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) {
      nuevos.mail = 'Ingresá un correo válido.';
    }

    if (!cargo) {
      nuevos.cargo = 'Seleccioná un cargo activo.';
    }

    if (especialidad.trim().length > 100) {
      nuevos.especialidad = 'La especialidad no puede superar los 100 caracteres.';
    }

    if (matricula.trim().length > 50) {
      nuevos.matricula = 'La matrícula no puede superar los 50 caracteres.';
    }

    setErrores(nuevos);

    if (Object.keys(nuevos).length > 0 || !cargo) {
      return;
    }

    const empleadoPayload = {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      documento: documento.trim() || null,
      telefono: telefono.trim(),
      mail: mail.trim() || null,
      cargo,
    };

    const perfil = {
      empleado: empleadoPayload,
      especialidad: esVeterinario ? especialidad.trim() || null : null,
      matricula: esVeterinario ? matricula.trim() || null : null,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarEmpleadoConPerfil(id, perfil);
      } else {
        await crearEmpleadoConPerfil(perfil);
      }

      Alert.alert(
        editando ? 'Empleado actualizado' : 'Empleado registrado',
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

  const crearCuenta = () => {
    if (id == null || !cargo) {
      return;
    }

    router.push(
      `/admin/usuarios/nuevo?idEmpleado=${id}&rol=${rolSugeridoParaCargo(
        cargo
      )}` as never
    );
  };

  if (!autorizado) {
    return (
      <AdminScreen>
        <AdminHeader
          title="Empleados"
          eyebrow="Personal"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para registrar empleados." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Detalle del empleado' : 'Nuevo empleado'}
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
          title={editando ? 'Detalle del empleado' : 'Nuevo empleado'}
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
        title={
          editando
            ? soloLectura
              ? 'Detalle del empleado'
              : 'Editar empleado'
            : 'Nuevo empleado'
        }
        subtitle={
          soloLectura
            ? 'Consultá los datos del integrante del equipo.'
            : 'Datos personales y cargo dentro de la clínica.'
        }
        eyebrow="Personal"
        onBack={() => router.back()}
      />

      {soloLectura ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Tu rol puede consultar el legajo, pero no modificarlo. La gestión de
            contrataciones y accesos queda reservada a Administración.
          </Text>
        </View>
      ) : null}

      <View style={AdminStyles.formCard}>
        <AdminField
          label="Nombre *"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ej. Lucía"
          error={errores.nombre}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Apellido *"
          value={apellido}
          onChangeText={setApellido}
          placeholder="Ej. Fernández"
          error={errores.apellido}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Documento"
          value={documento}
          onChangeText={setDocumento}
          placeholder="Ej. 4.123.456-7"
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Teléfono *"
          value={telefono}
          onChangeText={setTelefono}
          placeholder="Ej. 099 123 456"
          keyboardType="phone-pad"
          error={errores.telefono}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Correo"
          value={mail}
          onChangeText={setMail}
          placeholder="Ej. nombre@tramana.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={errores.mail}
          editable={!soloLectura && !guardando}
        />

        <AdminSelect
          label="Cargo *"
          placeholder="Seleccioná un cargo"
          value={cargo}
          options={opcionesCargo}
          onChange={setCargo}
          disabled={soloLectura || guardando || cargoBloqueado}
          error={errores.cargo}
          emptyMessage={
            hayCargosActivos
              ? 'No hay cargos disponibles.'
              : 'No hay cargos activos. Creá o activá un cargo primero.'
          }
          searchable
        />

        {cargoBloqueado ? (
          <Text style={AdminStyles.helpText}>
            {cargoOriginal === 'Veterinario'
              ? 'El cargo de un veterinario no se puede cambiar desde este formulario.'
              : 'El empleado ya tiene una cuenta vinculada. El cambio de cargo requiere revisar sus permisos.'}
          </Text>
        ) : null}

        {esVeterinario ? (
          <View style={{ marginTop: 4 }}>
            <Text style={AdminStyles.sectionTitle}>Datos profesionales</Text>
            <Text style={AdminStyles.sectionSubtitle}>
              Información correspondiente al perfil veterinario.
            </Text>

            <View style={{ marginTop: 12 }}>
              <AdminField
                label="Especialidad"
                value={especialidad}
                onChangeText={setEspecialidad}
                placeholder="Ej. Clínica de pequeños animales"
                error={errores.especialidad}
                editable={!soloLectura && !guardando}
              />

              <AdminField
                label="Matrícula"
                value={matricula}
                onChangeText={setMatricula}
                placeholder="Ej. 12345"
                error={errores.matricula}
                editable={!soloLectura && !guardando}
              />
            </View>
          </View>
        ) : null}

        {soloLectura ? null : (
          <AdminButton
            label={editando ? 'Guardar cambios' : 'Registrar empleado'}
            onPress={guardar}
            loading={guardando}
            disabled={!hayCargosActivos && !editando}
          />
        )}
      </View>

      {editando && id != null && !soloLectura ? (
        <View style={AdminStyles.formCard}>
          <Text style={AdminStyles.sectionTitle}>Gestión del empleado</Text>

          {puedeGestionarContrataciones ? (
            <AdminButton
              label="Ver contrataciones"
              variant="secondary"
              onPress={() =>
                router.push(
                  `/admin/empleados/${id}/contrataciones` as never
                )
              }
              style={{ marginBottom: 10 }}
            />
          ) : null}

          {puedeGestionarUsuarios ? (
            cuentaEmpleado ? (
              <>
                <View style={AdminStyles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.label}>Cuenta de acceso</Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {cuentaEmpleado.nombreUsuario}
                    </Text>
                  </View>
                  <AdminBadge
                    label={cuentaEmpleado.activo ? 'Activa' : 'Inactiva'}
                    tone={cuentaEmpleado.activo ? 'success' : 'danger'}
                  />
                </View>

                <AdminButton
                  label="Ver cuenta"
                  variant="secondary"
                  onPress={() =>
                    router.push(
                      `/admin/usuarios/${cuentaEmpleado.idUsuario}` as never
                    )
                  }
                  style={{ marginTop: 10 }}
                />
              </>
            ) : (
              <>
                <Text style={AdminStyles.listSubtitle}>
                  {cargo === 'Veterinario' || cargo === 'Recepcionista'
                    ? `Se creará una cuenta con rol ${cargo}.`
                    : 'Se creará una cuenta con rol Empleado; podés ajustarlo en el formulario de usuarios.'}
                </Text>

                <AdminButton
                  label="Crear cuenta de acceso"
                  variant="secondary"
                  onPress={crearCuenta}
                  style={{ marginTop: 10 }}
                />
              </>
            )
          ) : null}
        </View>
      ) : null}
    </AdminScreen>
  );
}
