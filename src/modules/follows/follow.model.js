const mongoose = require("mongoose")

const followSchema = new mongoose.Schema({
    follower: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    },
    following: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "accepted"],
        default: "pending"
    },
},
{ timestamps: true, versionKey: false }
);

followSchema.index({ follower: 1, following: 1}, { unique: true});
followSchema.index({ follower: 1, status: 1 });
followSchema.index({ following: 1, status:  1 })

module.exports = mongoose.model("Follow", followSchema);