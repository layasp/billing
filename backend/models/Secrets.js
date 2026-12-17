const mongoose = require('mongoose');

const secretSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.String,
      ref: 'User',
      required: true,
      unique: true,
    },
    secret: {
      type: [String],
      default: [],
    },
  },
  { collection: 'secrets' }
);

module.exports = mongoose.model('Secret', secretSchema);