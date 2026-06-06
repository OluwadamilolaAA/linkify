const CustomAPIError = require("../error/custom-error");

const errorHandler = (err, req, res, next) => {
    console.error(err);

    if(err instanceof CustomAPIError) {
        return res.status(err.statusCode).json({message: err.message});
    }

    return res.status(500).json({message: "Internal Server Error"});
}

module.exports = errorHandler;