const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Note title is required.'],
      trim: true,
      minlength: [1, 'Note title cannot be empty.'],
      maxlength: [200, 'Note title cannot exceed 200 characters.'],
    },
    content: {
      type: String,
      trim: true,
      default: '',
      maxlength: [5000, 'Note content cannot exceed 5000 characters.'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Note owner is required.'],
    },
  },
  {
    // Automatically adds and updates createdAt and updatedAt fields
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model('Note', noteSchema);
