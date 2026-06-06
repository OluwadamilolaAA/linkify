const likeService = require("./like.service");
const asyncWrapper = require("../../common/middleware/async");
const UnauthorizedError = require("../../common/error/unauthorize");


const likePost = asyncWrapper(async (req, res) => {
    if (!req.user) {
        throw new UnauthorizedError("You must be logged in to like a post");
    }

    const result  = await likeService.likePost(
        req.user.userId,
        req.params.postId
    );

    return res.status(200).json(result);
})

module.exports = {  likePost };