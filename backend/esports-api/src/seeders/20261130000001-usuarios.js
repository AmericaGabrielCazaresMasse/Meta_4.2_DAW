'use strict';
/** @type {import('sequelize-cli').Migration} */

// Usuario Admin inicial. La contraseña sale del .env (ADMIN_PASS),
// igual que en src/scripts/crear-admin.js, nunca queda escrita aquí.
import 'dotenv/config';
import bcrypt from 'bcryptjs';

export default {
  async up(queryInterface) {
    const username = process.env.ADMIN_USER;
    const password = process.env.ADMIN_PASS;
    if (!username || !password) {
      throw new Error('Define ADMIN_USER y ADMIN_PASS en el .env antes de sembrar');
    }
    const password_hash = await bcrypt.hash(password, 10);
    const ahora = new Date();
    await queryInterface.bulkInsert('usuarios', [
      { username, password_hash, rol: 'Admin', created_at: ahora, updated_at: ahora },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('usuarios', {
      username: process.env.ADMIN_USER,
    });
  },
};
