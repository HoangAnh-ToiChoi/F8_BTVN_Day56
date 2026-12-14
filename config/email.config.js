const emailConfig = {
    get provider() {
        return process.env.EMAIL_PROVIDER;
    },
    brevo: {
        get apiUrl() {
            return process.env.BREVO_API_URL;
        },
        get apiKey() {
            return process.env.BREVO_API_KEY;
        },
        get senderEmail() {
            return process.env.BREVO_SENDER_EMAIL;
        },
        get senderName() {
            return process.env.BREVO_SENDER_NAME;
        },
        get headers() {
            return {
                "api-key": process.env.BREVO_API_KEY,
                "Content-Type": "application/json",
                accept: "application/json",
            };
        },
        timeoutMs: 10000,
    },
    get clientUrl() {
        return process.env.CLIENT_URL || "http://localhost:5173";
    },
};

module.exports = emailConfig;
