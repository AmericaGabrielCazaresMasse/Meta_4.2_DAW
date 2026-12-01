'use strict';
/** @type {import('sequelize-cli').Migration} */

export default {
  async up(queryInterface) {
    const ahora = new Date();
    await queryInterface.bulkInsert('rosters', [
      { nombre: 'T1 Principal', juego: 'League of Legends', tipo: 'Principal', temporada: '2026', created_at: ahora, updated_at: ahora },
      { nombre: 'T1 Academy', juego: 'League of Legends', tipo: 'Academy', temporada: '2026', created_at: ahora, updated_at: ahora },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('rosters', null, {});
  },
};
