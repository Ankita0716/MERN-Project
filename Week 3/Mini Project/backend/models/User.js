const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long.'],
      maxlength: [60, 'Name cannot exceed 60 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address.'],
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [6, 'Password must be at least 6 characters long.'],
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Cascade-delete all tasks belonging to a user deleted via Mongoose document.deleteOne()
userSchema.pre('deleteOne', { document: true, query: false }, async function () {
  const Task = mongoose.model('Task');
  await Task.deleteMany({ user: this._id });
});

// Cascade-delete all tasks when deleting via query methods (findByIdAndDelete, findOneAndDelete, deleteOne, deleteMany)
async function cascadeDeleteTasksForQuery() {
  const Task = mongoose.model('Task');
  const matchingUsers = await this.model.find(this.getFilter()).select('_id').lean();
  if (matchingUsers.length > 0) {
    const userIds = matchingUsers.map((u) => u._id);
    await Task.deleteMany({ user: { $in: userIds } });
  }
}

userSchema.pre('findOneAndDelete', cascadeDeleteTasksForQuery);
userSchema.pre('deleteOne', { document: false, query: true }, cascadeDeleteTasksForQuery);
userSchema.pre('deleteMany', cascadeDeleteTasksForQuery);

module.exports = mongoose.model('User', userSchema);
