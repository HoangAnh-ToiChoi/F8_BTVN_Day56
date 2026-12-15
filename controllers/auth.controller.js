const authService = require("../services/auth.service");

class authController {
    async login(req, res) {
        const { email, password } = req.body;
        console.log(email, password);
        if (!email || !password) {
            const err = new Error("Unauthorized");
            err.status = 401;
            throw err;
        }
        const data = await authService.login(email, password);
        res.sussces(data, 201);
    }

    async register(req, res) {
        const data = await authService.register(req.body);
        res.sussces(data, 201);
    }

    async refreshToken(req, res) {
        const data = await authService.refreshToken(req.body);
        res.sussces(data, 201);
    }

    async logout(req, res) {
        const data = await authService.logout(req.user.accessToken);

        res.sussces(data, 201);
    }

    async changePassword(req, res) {
        const data = await authService.changePassword(req.user, req.body);

        res.sussces(data, 201);
    }

    async verifyEmail(req, res) {
        const token = req.body.token;
        const user = req.body.user;
        const data = await authService.verifyEmail(token, user);
        res.sussces(data);
    }

    async resendVerifyEmail(req, res) {
        const token = await authService.resendVerifyEmail(req.user);
        res.sussces(token);
    }
}

module.exports = new authController();
