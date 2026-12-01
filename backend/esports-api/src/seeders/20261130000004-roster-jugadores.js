'use strict';
/** @type {import('sequelize-cli').Migration} */

// Asignaciones iniciales. Los ids se buscan por nickname/nombre en vez
// de suponerlos, para que el seeder funcione aunque la base ya tenga
// otros renglones y el autoincremental no empiece en 1.
export default {
  async up(queryInterface) {
    const [jugadores] = await queryInterface.sequelize.query(
      "SELECT id, nickname FROM jugadores WHERE nickname IN ('Zeus','Oner','Faker','Gumayusi','Keria','TheShy')"
    );
    const [rosters] = await queryInterface.sequelize.query(
      "SELECT id, nombre FROM rosters WHERE nombre IN ('T1 Principal','T1 Academy')"
    );
    const idJugador = Object.fromEntries(jugadores.map((j) => [j.nickname, j.id]));
    const idRoster = Object.fromEntries(rosters.map((r) => [r.nombre, r.id]));
    const ahora = new Date();
    const fila = (roster, jugador, rol_en_roster) => ({
      id_roster: idRoster[roster],
      id_jugador: idJugador[jugador],
      rol_en_roster,
      created_at: ahora,
      updated_at: ahora,
    });

    await queryInterface.bulkInsert('roster_jugadores', [
      fila('T1 Principal', 'Zeus', 'Titular'),
      fila('T1 Principal', 'Oner', 'Titular'),
      fila('T1 Principal', 'Faker', 'Titular'),
      fila('T1 Principal', 'Gumayusi', 'Titular'),
      fila('T1 Principal', 'Keria', 'Titular'),
      fila('T1 Academy', 'TheShy', 'Titular'),
      fila('T1 Academy', 'Zeus', 'Suplente'),
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('roster_jugadores', null, {});
  },
};
