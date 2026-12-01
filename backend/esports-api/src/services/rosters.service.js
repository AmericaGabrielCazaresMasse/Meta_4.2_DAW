import { Roster, Jugador } from '../models/index.js';
import { badRequest, notFound, conflict } from '../utils/httpError.js';

export const TIPOS = ['Principal', 'Academy'];
export const ROLES_EN_ROSTER = ['Titular', 'Suplente'];
const MAX_TITULARES = 5;


function validarDatos(data, { parcial = false } = {}) {
  if (!parcial || data.nombre !== undefined) {
    if (typeof data.nombre !== 'string' || data.nombre.trim() === '') {
      throw badRequest('El nombre es obligatorio');
    }
  }
  if (!parcial || data.tipo !== undefined) {
    if (!TIPOS.includes(data.tipo)) {
      throw badRequest(`Tipo inválido. Valores permitidos: ${TIPOS.join(', ')}`);
    }
  }
  if (!parcial || data.temporada !== undefined) {
    if (data.temporada === undefined || data.temporada === null || String(data.temporada).trim() === '') {
      throw badRequest('La temporada es obligatoria');
    }
  }
  if (data.juego !== undefined && (typeof data.juego !== 'string' || data.juego.trim() === '')) {
    throw badRequest('El juego no puede estar vacío');
  }
}

async function obtenerRoster(idRoster) {
  const roster = await Roster.findByPk(idRoster);
  if (!roster) throw notFound('Roster no encontrado');
  return roster;
}

async function jugadoresDelRoster(roster) {
  return roster.getJugadores({
    joinTableAttributes: ['id', 'rol_en_roster'],
    order: [['id', 'ASC']],
  });
}

function formatearAsignacion(roster, jugador) {
  return {
    id_roster: roster.id,
    id_jugador: jugador.id,
    nickname: jugador.nickname,
    rol: jugador.rol,
    rol_en_roster: jugador.RosterJugador.rol_en_roster,
  };
}

function validarRolEnRoster(valor) {
  if (!ROLES_EN_ROSTER.includes(valor)) {
    throw badRequest(`rol_en_roster inválido. Valores permitidos: ${ROLES_EN_ROSTER.join(', ')}`);
  }
}

async function validarTitular(roster, jugador, idJugadorExcluir = null) {
  const titulares = (await jugadoresDelRoster(roster)).filter(
    (j) => j.RosterJugador.rol_en_roster === 'Titular' && j.id !== idJugadorExcluir
  );

  if (titulares.length >= MAX_TITULARES) {
    throw conflict(`El roster ya tiene ${MAX_TITULARES} titulares`);
  }

  const mismoRol = titulares.find((t) => t.rol === jugador.rol);
  if (mismoRol) {
    throw conflict(`Ya existe un titular con el rol ${jugador.rol} en este roster (${mismoRol.nickname})`);
  }
}

export async function listar({ tipo, temporada }) {
  const where = {};

  if (tipo !== undefined) {
    if (!TIPOS.includes(tipo)) throw badRequest(`Tipo inválido. Valores permitidos: ${TIPOS.join(', ')}`);
    where.tipo = tipo;
  }
  if (temporada !== undefined) where.temporada = String(temporada);

  const rosters = await Roster.findAll({
    where,
    attributes: { exclude: ['createdAt', 'updatedAt'] },
    order: [['id', 'ASC']],
  });

  return Promise.all(
    rosters.map(async (r) => {
      const json = r.toJSON();
      json.cantidad_jugadores = await r.countJugadores();
      return json;
    })
  );
}

export async function obtener(id) {
  const roster = await obtenerRoster(id);
  const jugadores = await jugadoresDelRoster(roster);

  return {
    id: roster.id,
    nombre: roster.nombre,
    juego: roster.juego,
    tipo: roster.tipo,
    temporada: roster.temporada,
    jugadores: jugadores.map((j) => ({
      id: j.id,
      nickname: j.nickname,
      rol: j.rol,
      rol_en_roster: j.RosterJugador.rol_en_roster,
    })),
  };
}

export async function crear(data) {
  validarDatos(data);
  const roster = await Roster.create({
    nombre: data.nombre.trim(),
    juego: data.juego?.trim(),
    tipo: data.tipo,
    temporada: String(data.temporada).trim(),
  });
  return obtener(roster.id);
}

export async function actualizar(id, data) {
  const roster = await obtenerRoster(id);

  validarDatos(data, { parcial: true });
  await roster.update({
    nombre: data.nombre?.trim(),
    juego: data.juego?.trim(),
    tipo: data.tipo,
    temporada: data.temporada !== undefined ? String(data.temporada).trim() : undefined,
  });
  return obtener(id);
}

export async function eliminar(id) {
  const roster = await obtenerRoster(id);
  await roster.destroy();
}

export async function listarAsignaciones(idRoster) {
  const roster = await obtenerRoster(idRoster);
  const jugadores = await jugadoresDelRoster(roster);
  return jugadores.map((j) => formatearAsignacion(roster, j));
}

export async function asignarJugador(idRoster, data) {
  const roster = await obtenerRoster(idRoster);

  const idJugador = Number(data.id_jugador);
  if (!Number.isInteger(idJugador) || idJugador <= 0) {
    throw badRequest('id_jugador es obligatorio y debe ser un entero positivo');
  }
  validarRolEnRoster(data.rol_en_roster);

  const jugador = await Jugador.findByPk(idJugador);
  if (!jugador) throw notFound('Jugador no encontrado');

  if (await roster.hasJugadores(jugador)) {
    throw conflict('El jugador ya está asignado a este roster');
  }

  if (data.rol_en_roster === 'Titular') {
    await validarTitular(roster, jugador);
  }

  await roster.addJugadores(jugador, { through: { rol_en_roster: data.rol_en_roster } });
  return formatearAsignacion(roster, { ...jugador.toJSON(), RosterJugador: { rol_en_roster: data.rol_en_roster } });
}

export async function cambiarRolJugador(idRoster, idJugador, data) {
  const roster = await obtenerRoster(idRoster);
  validarRolEnRoster(data.rol_en_roster);

  if (!(await roster.hasJugadores(idJugador))) {
    throw notFound('El jugador no está asignado a este roster');
  }

  const [jugador] = await roster.getJugadores({
    where: { id: idJugador },
    joinTableAttributes: ['id', 'rol_en_roster'],
  });
  if (!jugador) throw notFound('El jugador no está asignado a este roster');

  if (data.rol_en_roster === 'Titular' && jugador.RosterJugador.rol_en_roster !== 'Titular') {
    await validarTitular(roster, jugador, jugador.id);
  }

  // Se actualiza el renglón intermedio que trae el propio mixin.
  await jugador.RosterJugador.update({ rol_en_roster: data.rol_en_roster });
  return formatearAsignacion(roster, { ...jugador.toJSON(), RosterJugador: { rol_en_roster: data.rol_en_roster } });
}

export async function quitarJugador(idRoster, idJugador) {
  const roster = await obtenerRoster(idRoster);

  if (!(await roster.hasJugadores(idJugador))) {
    throw notFound('El jugador no está asignado a este roster');
  }

  await roster.removeJugadores(idJugador);
}
