const jwt = require("jsonwebtoken");
const { secretEmail } = require("../config/jwt.config");
const { transporter } = require("../config/nodemailer");

class EmailService {
    async sendVerifyEmail(user) {
        const token = jwt.sign(
            {
                sub: user.id,
            },
            secretEmail,
            { expiresIn: "2h" },
        );

        const info = await transporter.sendMail({
            from: "hoanganh281205@gmail.com",
            to: user.email,
            subject: "Confirm Your Email",
            html: ` <p>Cảm ơn bạn đã đăng ký tài khoản. Vui lòng bấm vào liên kết dưới đây để kích hoạt tài khoản (liên kết có hiệu lực trong 2 giờ):</p>
                <p>
                    <a href="http://localhost:5173?token=${token}" style="display:inline-block;padding:10px 20px;background:#007bff;color:#fff;text-decoration:none;border-radius:4px;">
                        Kích hoạt tài khoản
                    </a>
                </p>`,
        });

        return info;
    }

    async sendChangePassword(user) {
        const changedAt = new Date().toLocaleString("vi-VN", {
            timeZone: "Asia/Ho_Chi_Minh",
        });
        const info = await transporter.sendMail({
            from: "hoanganh281205@gmail.com",
            to: user.email,
            subject: "Thông báo thay đổi mật khẩu",
            text: `Mật khẩu tài khoản của bạn đã được thay đổi thành công và lúc : ${changedAt}`,
        });

        return info;
    }
}

module.exports = new EmailService();
