const commentService = require('./comment.service');
const asyncWrapper = require("../../common/middleware/async");
const UnauthorizedError = require("../../common/error/unauthorize");

const addComment = asyncWrapper(async (req, res) => {
    if(!req.user) {
        throw new UnauthorizedError("Invalid authorization");
    }

    const comment = await commentService.addComment(
        req.user.userId,
        req.params.postId,
        req.body.text
    )

    return res.status(201).json({message: "Comment added successfully", comment});
});

const addReply = asyncWrapper(async (req, res) => {
    if(!req.user) {
        throw new UnauthorizedError("Invalid authorization");
    }

    const reply = await commentService.addReply(
        req.user.userId,
        req.params.postId,
        req.params.commentId,
        req.body.text
    );

    return res.status(201).json({message: "Reply added successfully", reply});
});

const deleteComment = asyncWrapper(async (req, res) => {
    if(!req.user) {
        throw new UnauthorizedError("Invalid authorization");
    }

    const result = await commentService.deleteComment(
        req.user.userId,
        req.params.commentId
    );
    return res.status(200).json(result);
});

module.exports = {
    addComment,
    addReply,
    deleteComment,
};
