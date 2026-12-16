const jwt = require("jsonwebtoken");

const { secretAuth: secretKeyAuth } = require("../config/jwt.config");
const revokedTokenModel = require("../models/revokedToken.model");

const authRequired = async (req, res, next) => {
    try {
        const accessToken = req.headers.authorization
            ?.replace("Bearer", "")
            ?.trim();

        if (!accessToken) return res.error("Unauthorized", 401);

        const payload = jwt.verify(accessToken, secretKeyAuth);

        const revokedToken = await revokedTokenModel.revokToken(accessToken);

        if (revokedToken) {
            return res.error("Unauthorized", 401);
        }

        req.user = {
            id: payload.sub,
            email: payload.email,
            accessToken,
        };

        next();
    } catch (e) {
        res.error("Unauthorized", 401);
    }
};

module.exports = authRequired;
