import * as service from '../services/rosters.service.js';
import { badRequest } from '../utils/httpError.js';

function parseId(valor, nombre = 'id') {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) throw badRequest(`${nombre} debe ser un entero positivo`);
  return id;
}

export async function listar(req, res, next) {
  try {
    res.status(200).json(await service.listar(req.query));
  } catch (err) {
    next(err);
  }
}

export async function obtener(req, res, next) {
  try {
    res.status(200).json(await service.obtener(parseId(req.params.id)));
  } catch (err) {
    next(err);
  }
}

export async function crear(req, res, next) {
  try {
    res.status(201).json(await service.crear(req.body ?? {}));
  } catch (err) {
    next(err);
  }
}

export async function actualizar(req, res, next) {
  try {
    res.status(200).json(await service.actualizar(parseId(req.params.id), req.body ?? {}));
  } catch (err) {
    next(err);
  }
}

export async function eliminar(req, res, next) {
  try {
    await service.eliminar(parseId(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function listarAsignaciones(req, res, next) {
  try {
    res.status(200).json(await service.listarAsignaciones(parseId(req.params.id)));
  } catch (err) {
    next(err);
  }
}

export async function asignarJugador(req, res, next) {
  try {
    res.status(201).json(await service.asignarJugador(parseId(req.params.id), req.body ?? {}));
  } catch (err) {
    next(err);
  }
}

export async function cambiarRolJugador(req, res, next) {
  try {
    const idRoster = parseId(req.params.id);
    const idJugador = parseId(req.params.id_jugador, 'id_jugador');
    res.status(200).json(await service.cambiarRolJugador(idRoster, idJugador, req.body ?? {}));
  } catch (err) {
    next(err);
  }
}

export async function quitarJugador(req, res, next) {
  try {
    const idRoster = parseId(req.params.id);
    const idJugador = parseId(req.params.id_jugador, 'id_jugador');
    await service.quitarJugador(idRoster, idJugador);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
