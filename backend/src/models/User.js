import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const STAMPS = ['planet', 'rocket', 'sun', 'peaks', 'satellite', 'comet'];

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-z0-9_.]{3,20}$/,
        'Username must be 3 to 20 characters: letters, numbers, dots or underscores',
      ],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    // select: false keeps the hash out of every query unless it is asked for by name.
    passwordHash: { type: String, required: true, select: false },

    // The public profile.
    bio: { type: String, trim: true, default: '', maxlength: [160, 'Bio must be 160 characters or fewer'] },
    city: { type: String, trim: true, default: '', maxlength: [30, 'City must be 30 characters or fewer'] },
    // Which drawing is on this person's postage stamp. Empty means the app picks one from the username.
    stamp: { type: String, enum: { values: ['', ...STAMPS], message: 'Unknown stamp' }, default: '' },

    // Lists of ids live here, so follows and saved posts need no extra collections.
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    saved: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
    activitySeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

userSchema.index({ following: 1 }); // to count someone's followers

userSchema.statics.hashPassword = (password) => bcrypt.hash(password, 10);

userSchema.methods.checkPassword = function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

export default mongoose.model('User', userSchema);
