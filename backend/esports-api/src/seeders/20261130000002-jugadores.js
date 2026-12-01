'use strict';
/** @type {import('sequelize-cli').Migration} */

export default {
  async up(queryInterface) {
    const ahora = new Date();
    await queryInterface.bulkInsert('jugadores', [
      { nickname: 'Zeus', nombre_real: 'Choi Woo-je', pais: 'Corea del Sur', rol: 'Top', estado: 'activo', created_at: ahora, updated_at: ahora },
      { nickname: 'Oner', nombre_real: 'Mun Hyeon-jun', pais: 'Corea del Sur', rol: 'Jungle', estado: 'activo', created_at: ahora, updated_at: ahora },
      { nickname: 'Faker', nombre_real: 'Lee Sang-hyeok', pais: 'Corea del Sur', rol: 'Mid', estado: 'activo', created_at: ahora, updated_at: ahora },
      { nickname: 'Gumayusi', nombre_real: 'Lee Min-hyeong', pais: 'Corea del Sur', rol: 'ADC', estado: 'activo', created_at: ahora, updated_at: ahora },
      { nickname: 'Keria', nombre_real: 'Ryu Min-seok', pais: 'Corea del Sur', rol: 'Support', estado: 'activo', created_at: ahora, updated_at: ahora },
      { nickname: 'TheShy', nombre_real: 'Kang Seung-lok', pais: 'Corea del Sur', rol: 'Top', estado: 'activo', created_at: ahora, updated_at: ahora },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('jugadores', null, {});
  },
};
