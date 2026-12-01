import { Router } from 'express';
import * as controller from '../controllers/rosters.controller.js';

const router = Router();

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.post('/', controller.crear);
router.put('/:id', controller.actualizar);
router.delete('/:id', controller.eliminar);

// Asignaciones de jugadores a un roster (parte del roster, no un recurso aparte).
router.get('/:id/jugadores', controller.listarAsignaciones);
router.post('/:id/jugadores', controller.asignarJugador);
router.put('/:id/jugadores/:id_jugador', controller.cambiarRolJugador);
router.delete('/:id/jugadores/:id_jugador', controller.quitarJugador);

export default router;
