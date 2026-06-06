const crypto = require("crypto")

const hashString = (string) => {
    return crypto.randomBytes(40).toString("hex")
}

module.exports = hashString;