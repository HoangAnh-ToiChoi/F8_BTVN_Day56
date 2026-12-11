const emailService = require("../services/email.service");

async function sendPasswordChangeEmail(payload) {
    await emailService.sendChangePassword(payload);
}

module.exports = sendPasswordChangeEmail;
