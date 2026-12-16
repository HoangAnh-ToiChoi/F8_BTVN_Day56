const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const bcrypt = require("bcrypt");

const authModel = require("../models/auth.model");
const { secretAuth: secretKey, secretEmail } = require("../config/jwt.config");
const userModel = require("../models/user.model");
const revokedTokenModel = require("../models/revokedToken.model");
const emailService = require("./email.service");
const queueService = require("./queue.service");

const httpError = (message, status) => {
    const err = new Error(message);
    err.status = status;
    return err;
};

class authService {
    async login(email, password) {
        const user = await userModel.findUserByEmail(email);

        if (!user) throw httpError("Unauthorized", 401);

        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) throw httpError("Unauthorized", 401);

        return await this._issueTokens(user);
    }

    async register({ email, password }) {
        const hashPasswor = await bcrypt.hash(password, 16);
        const user = await authModel.register(email, hashPasswor);

        const tokens = await this._issueTokens(user);

        await queueService.push({
            type: "sendVerificationEmail",
            payload: JSON.stringify(user),
        });

        return tokens;
    }

    async refreshToken({ refresh_token }) {
        const user = await authModel.findUserByRefeshToken(refresh_token);
        if (!user) {
            const err = new Error("Unauthorized");
            err.status = 401;
            throw err;
        }
        return await this._issueTokens(user);
    }

    async logout(token) {
        await revokedTokenModel.updaterevokToken(token);
        return true;
    }

    async changePassword(user, { password, newPassword, confirmPassword }) {
        if (newPassword !== confirmPassword)
            throw httpError("Passwords do not match", 400);

        const data = await userModel.findUserByEmail(user.email);
        const isValid = await bcrypt.compare(password, data.password);

        if (!isValid) throw httpError("Password is not correct", 400);

        if (newPassword === password) {
            throw httpError(
                "New password must not be identical to the current password",
                400,
            );
        }

        const hashNewPasswor = await bcrypt.hash(newPassword, 16);

        await authModel.changePassword(user.email, hashNewPasswor);

        await queueService.push({
            type: "sendPasswordChangeEmail",
            payload: JSON.stringify(user),
        });
        return "Change password success";
    }

    async verifyEmail(token) {
        const payload = jwt.verify(token, secretEmail);
        const userId = payload.sub;
        const info = await authModel.findOneById(userId);
        if (info.verified_at) {
            const err = new Error("Email verified");
            err.status = 401;
            throw err;
        }
        await authModel.verifyEmail(info.email);
        return "Verify email success";
    }

    async resendVerifyEmail(user) {
        await emailService.sendVerifyEmail(user);
        return "Resend verify email success";
    }

    async _issueTokens(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            exp: Math.floor(Date.now() / 1000) + 60 * 60,
        };

        const accessToken = jwt.sign(payload, secretKey);
        const refreshToken = crypto.randomBytes(16).toString("hex");
        const refreshTtl = new Date(Date.now() + 60 * 60 * 24 * 7 * 1000);

        await authModel.updateRefreshToken(
            refreshToken,
            refreshTtl,
            user.email,
        );

        return {
            access_token: accessToken,
            refresh_token: refreshToken,
        };
    }
}

module.exports = new authService();
