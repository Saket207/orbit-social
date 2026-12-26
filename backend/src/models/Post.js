import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

export const DESIGNS = ['paper', 'airmail', 'sunset', 'space', 'mint'];

// Likes and comments live inside the post, so the app needs only two collections.
// The username is saved next to the user id so the feed can show it without a second query.
const likeSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema({
  user: { type: ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, trim: true, maxlength: 1000, default: '' },
    design: { type: String, enum: DESIGNS, default: 'paper' },
    tags: { type: [String], default: [] }, // read from the text when the post is saved
    editedAt: { type: Date },
    // Stored in the post because Render's free disk is wiped on every restart.
    // The browser shrinks photos before upload, so each one is small.
    image: {
      data: { type: Buffer },
      contentType: { type: String },
    },
    likes: { type: [likeSchema], default: [] },
    comments: { type: [commentSchema], default: [] },
    // Kept in step with the arrays so the feed can sort by them using an index.
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// One index for each way the feed can be sorted or filtered.
postSchema.index({ likesCount: -1, _id: -1 });
postSchema.index({ commentsCount: -1, _id: -1 });
postSchema.index({ author: 1, _id: -1 });
postSchema.index({ tags: 1, _id: -1 });

export default mongoose.model('Post', postSchema);
