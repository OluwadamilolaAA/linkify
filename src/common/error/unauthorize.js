const CustomAPIError = require("./custom-error");

class UnauthorizeError extends CustomAPIError {
    constructor(message) {
        super(message, 401);
        this.statusCode = 401;
    }
}
module.exports = UnauthorizeError;