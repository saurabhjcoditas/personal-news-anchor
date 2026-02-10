const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const BroadcastSegment = sequelize.define('BroadcastSegment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    broadcast_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    article_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    headline: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    script_text: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    audio_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    voice: {
      type: DataTypes.STRING,
      defaultValue: 'alloy',
      comment: 'TTS voice: alloy, echo, fable, onyx, nova, shimmer',
    },
  }, {
    tableName: 'broadcast_segments',
  });

  return BroadcastSegment;
};





