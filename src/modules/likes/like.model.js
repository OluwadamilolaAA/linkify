const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        post: {
            type: mongoose.Types.ObjectId,
            ref: 'Post',
            required: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

likeSchema.index({ user: 1, post: 1}, { unique: true});
likeSchema.index({ post: 1 });
module.exports = mongoose.model('Like', likeSchema);