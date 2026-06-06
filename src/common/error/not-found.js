const CustomAPIError = require("./custom-error");

class NotFoundError extends CustomAPIError {
    constructor(message) {
        super(message, 404);
        this.statusCode = 404;  
    }
}
module.exports = NotFoundError;