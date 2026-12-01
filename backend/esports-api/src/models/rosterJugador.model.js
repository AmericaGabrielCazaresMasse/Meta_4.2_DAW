import { DataTypes } from 'sequelize';

export default (sequelize) =>
  sequelize.define(
    'RosterJugador',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      id_roster: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'rosters', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      id_jugador: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'jugadores', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      rol_en_roster: {
        type: DataTypes.ENUM('Titular', 'Suplente'),
        allowNull: false,
      },
    },
    {

      tableName: 'roster_jugadores',
      underscored: true,
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ['id_roster', 'id_jugador'],
          name: 'uq_roster_jugador',
        },
      ],
    }
  );
