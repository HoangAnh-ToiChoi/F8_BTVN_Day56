const jwt = require("jsonwebtoken");
const { secretEmail } = require("../config/jwt.config");
const emailConfig = require("../config/email.config");

class EmailService {
    async deliver({ to, subject, html, text }) {
        const { apiUrl, apiKey, senderEmail, senderName, headers, timeoutMs } = emailConfig.brevo;
        if (!apiUrl || !apiKey || !senderEmail) {
            throw new Error("Missing BREVO_API_URL, BREVO_API_KEY, or BREVO_SENDER_EMAIL in .env");
        }

        const response = await fetch(apiUrl, {
            method: "POST",
            headers,
            body: JSON.stringify({
                sender: { name: senderName, email: senderEmail },
                to: [{ email: to }],
                subject,
                ...(html ? { htmlContent: html } : {}),
                ...(text ? { textContent: text } : {}),
            }),
            signal: AbortSignal.timeout(timeoutMs),
        });

    if (!response.ok) {
        const errorBody = await response.text().catch(() => "");
        throw new Error(`Brevo API error ${response.status}: ${errorBody || response.statusText}`);
    }

    return response.json();
}

    async sendVerifyEmail(user) {
        const token = jwt.sign(
            {
                sub: user.id,
            },
            secretEmail,
            { expiresIn: "2h" },
        );

        return this.deliver({
            to: user.email,
            subject: "Confirm Your Email",
            html: ` <p>Cảm ơn bạn đã đăng ký tài khoản. Vui lòng bấm vào liên kết dưới đây để kích hoạt tài khoản (liên kết có hiệu lực trong 2 giờ):</p>
                <p>
                    <a href="${emailConfig.clientUrl}?token=${token}" style="display:inline-block;padding:10px 20px;background:#007bff;color:#fff;text-decoration:none;border-radius:4px;">
                        Kích hoạt tài khoản
                    </a>
                </p>`,
        });
    }

    async sendChangePassword(user) {
        const changedAt = new Date().toLocaleString("vi-VN", {
            timeZone: "Asia/Ho_Chi_Minh",
        });

        return this.deliver({
            to: user.email,
            subject: "Thông báo thay đổi mật khẩu",
            text: `Mật khẩu tài khoản của bạn đã được thay đổi thành công và lúc : ${changedAt}`,
        });
    }
}

module.exports = new EmailService();
