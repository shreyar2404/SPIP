package com.spip.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

/**
 * Email Service — beautiful HTML emails for OTP verification, password reset,
 * and booking confirmation. All methods are @Async and fully exception-safe.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:not-configured}")
    private String fromEmail;

    // ─────────────────────────────────────────────
    //  Email Verification OTP
    // ─────────────────────────────────────────────
    @Async
    public void sendEmailVerificationOtp(String toEmail, String otp, String firstName) {
        log.info("==============================================");
        log.info("  EMAIL VERIFICATION OTP for {}: {}", toEmail, otp);
        log.info("==============================================");
        sendHtmlEmail(toEmail, "Verify your email – SPIP", buildVerificationEmail(firstName, otp));
    }

    // ─────────────────────────────────────────────
    //  Password Reset OTP
    // ─────────────────────────────────────────────
    @Async
    public void sendPasswordResetOtp(String toEmail, String otp, String firstName) {
        log.info("==============================================");
        log.info("  PASSWORD RESET OTP for {}: {}", toEmail, otp);
        log.info("==============================================");
        sendHtmlEmail(toEmail, "Reset your SPIP password", buildPasswordResetEmail(firstName, otp));
    }

    // ─────────────────────────────────────────────
    //  Booking Confirmation
    // ─────────────────────────────────────────────
    @Async
    public void sendBookingConfirmation(String toEmail, String firstName,
                                        String referenceNumber, String plotNumber,
                                        String projectName) {
        sendHtmlEmail(toEmail,
                "Booking Confirmed – " + referenceNumber + " | SPIP",
                buildBookingConfirmationEmail(firstName, referenceNumber, plotNumber, projectName));
    }

    // ══════════════════════════════════════════════
    //  HTML TEMPLATES
    // ══════════════════════════════════════════════

    private String buildVerificationEmail(String firstName, String otp) {
        return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"UTF-8\">"
            + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"></head>"
            + "<body style=\"margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;\">"
            + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:#f4f6fb;padding:40px 0;\">"
            + "<tr><td align=\"center\"><table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"max-width:600px;width:100%;\">"

            // Header
            + "<tr><td style=\"background:linear-gradient(135deg,#1a237e 0%,#283593 100%);border-radius:16px 16px 0 0;padding:36px 40px;text-align:center;\">"
            + "<div style=\"font-size:28px;font-weight:800;color:#ffffff;letter-spacing:1px;\">&#127959; SPIP</div>"
            + "<div style=\"font-size:12px;color:#c5cae9;margin-top:6px;letter-spacing:3px;text-transform:uppercase;\">Smart Plot Investment Platform</div>"
            + "</td></tr>"

            // Body
            + "<tr><td style=\"background:#ffffff;padding:40px 40px 32px;\">"
            + "<div style=\"font-size:22px;font-weight:700;color:#1a237e;margin-bottom:12px;\">Verify your email address &#9989;</div>"
            + "<div style=\"font-size:15px;color:#555;line-height:1.7;margin-bottom:28px;\">Hi <strong>" + firstName + "</strong>, welcome to SPIP! &#128075;<br>"
            + "Enter the 6-digit code below to verify your email and activate your account.</div>"

            // OTP Box
            + "<div style=\"background:#f0f4ff;border:2px dashed #3949ab;border-radius:14px;padding:32px;text-align:center;margin-bottom:28px;\">"
            + "<div style=\"font-size:11px;color:#7986cb;letter-spacing:4px;text-transform:uppercase;margin-bottom:14px;\">Your Verification Code</div>"
            + "<div style=\"font-size:54px;font-weight:900;color:#1a237e;letter-spacing:16px;font-family:'Courier New',monospace;\">" + otp + "</div>"
            + "<div style=\"margin-top:16px;display:inline-block;background:#e53935;color:#fff;font-size:12px;font-weight:700;"
            + "padding:6px 18px;border-radius:20px;letter-spacing:1px;\">&#9200; Expires in 5 minutes</div>"
            + "</div>"

            // Steps
            + "<div style=\"background:#f8f9ff;border-radius:10px;padding:20px 24px;margin-bottom:24px;\">"
            + "<div style=\"font-size:13px;font-weight:700;color:#3949ab;margin-bottom:10px;\">How to verify:</div>"
            + "<div style=\"font-size:13px;color:#555;line-height:2.2;\">"
            + "1&#65039;&#8419;&nbsp; Open the SPIP app or browser tab<br>"
            + "2&#65039;&#8419;&nbsp; Enter the 6-digit code shown above<br>"
            + "3&#65039;&#8419;&nbsp; Start browsing &amp; investing in plots &#127968;"
            + "</div></div>"

            + "<div style=\"font-size:12px;color:#aaa;line-height:1.6;\">"
            + "If you didn't create a SPIP account, you can safely ignore this email.</div>"
            + "</td></tr>"

            // Footer
            + "<tr><td style=\"background:#eef0fb;border-radius:0 0 16px 16px;padding:18px 40px;text-align:center;\">"
            + "<div style=\"font-size:11px;color:#9fa8da;\">&copy; 2025 Smart Plot Investment Platform &nbsp;&middot;&nbsp; Automated email — please do not reply</div>"
            + "</td></tr>"

            + "</table></td></tr></table></body></html>";
    }

    private String buildPasswordResetEmail(String firstName, String otp) {
        return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"UTF-8\">"
            + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"></head>"
            + "<body style=\"margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;\">"
            + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:#f4f6fb;padding:40px 0;\">"
            + "<tr><td align=\"center\"><table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"max-width:600px;width:100%;\">"

            // Header
            + "<tr><td style=\"background:linear-gradient(135deg,#b71c1c 0%,#c62828 100%);border-radius:16px 16px 0 0;padding:36px 40px;text-align:center;\">"
            + "<div style=\"font-size:36px;margin-bottom:8px;\">&#128272;</div>"
            + "<div style=\"font-size:24px;font-weight:800;color:#ffffff;\">Password Reset</div>"
            + "<div style=\"font-size:12px;color:#ffcdd2;margin-top:4px;letter-spacing:3px;text-transform:uppercase;\">Smart Plot Investment Platform</div>"
            + "</td></tr>"

            // Body
            + "<tr><td style=\"background:#ffffff;padding:40px 40px 32px;\">"
            + "<div style=\"font-size:15px;color:#555;line-height:1.7;margin-bottom:28px;\">Hi <strong>" + firstName + "</strong>,<br>"
            + "We received a request to reset your SPIP password. Use the code below to proceed.</div>"

            // OTP Box
            + "<div style=\"background:#fff8f8;border:2px dashed #e53935;border-radius:14px;padding:32px;text-align:center;margin-bottom:28px;\">"
            + "<div style=\"font-size:11px;color:#ef9a9a;letter-spacing:4px;text-transform:uppercase;margin-bottom:14px;\">Password Reset Code</div>"
            + "<div style=\"font-size:54px;font-weight:900;color:#b71c1c;letter-spacing:16px;font-family:'Courier New',monospace;\">" + otp + "</div>"
            + "<div style=\"margin-top:16px;display:inline-block;background:#e53935;color:#fff;font-size:12px;font-weight:700;"
            + "padding:6px 18px;border-radius:20px;letter-spacing:1px;\">&#9200; Expires in 5 minutes</div>"
            + "</div>"

            // Warning box
            + "<div style=\"background:#fff3e0;border-left:5px solid #ff9800;border-radius:8px;padding:18px;margin-bottom:24px;\">"
            + "<div style=\"font-size:13px;font-weight:700;color:#e65100;margin-bottom:6px;\">&#9888;&#65039; Security Notice</div>"
            + "<div style=\"font-size:13px;color:#bf360c;line-height:1.7;\">"
            + "If you did NOT request a password reset, ignore this email — your account is safe.<br>"
            + "<strong>Never share this code with anyone.</strong>"
            + "</div></div>"

            + "<div style=\"font-size:12px;color:#aaa;line-height:1.6;\">This code can only be used once and will expire in 5 minutes.</div>"
            + "</td></tr>"

            // Footer
            + "<tr><td style=\"background:#fff3e0;border-radius:0 0 16px 16px;padding:18px 40px;text-align:center;\">"
            + "<div style=\"font-size:11px;color:#bcaaa4;\">&copy; 2025 Smart Plot Investment Platform &nbsp;&middot;&nbsp; Automated email — please do not reply</div>"
            + "</td></tr>"

            + "</table></td></tr></table></body></html>";
    }

    private String buildBookingConfirmationEmail(String firstName, String referenceNumber,
                                                  String plotNumber, String projectName) {
        return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"UTF-8\">"
            + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"></head>"
            + "<body style=\"margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;\">"
            + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:#f4f6fb;padding:40px 0;\">"
            + "<tr><td align=\"center\"><table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"max-width:600px;width:100%;\">"

            // Header
            + "<tr><td style=\"background:linear-gradient(135deg,#1b5e20 0%,#2e7d32 100%);border-radius:16px 16px 0 0;padding:36px 40px;text-align:center;\">"
            + "<div style=\"font-size:52px;margin-bottom:10px;\">&#127881;</div>"
            + "<div style=\"font-size:26px;font-weight:800;color:#ffffff;\">Booking Confirmed!</div>"
            + "<div style=\"font-size:12px;color:#c8e6c9;margin-top:4px;letter-spacing:3px;text-transform:uppercase;\">Smart Plot Investment Platform</div>"
            + "</td></tr>"

            // Body
            + "<tr><td style=\"background:#ffffff;padding:40px 40px 32px;\">"
            + "<div style=\"font-size:15px;color:#555;line-height:1.7;margin-bottom:28px;\">Hi <strong>" + firstName + "</strong>, congratulations! &#127942;<br>"
            + "Your plot booking has been confirmed. Here are your details:</div>"

            // Booking Details Card
            + "<div style=\"background:#f1f8e9;border-radius:12px;padding:24px;margin-bottom:28px;border-left:5px solid #2e7d32;\">"
            + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\">"
            + "<tr><td style=\"padding:12px 0;border-bottom:1px solid #dcedc8;\">"
            + "<div style=\"font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;\">Reference Number</div>"
            + "<div style=\"font-size:18px;font-weight:800;color:#1b5e20;font-family:'Courier New',monospace;\">" + referenceNumber + "</div>"
            + "</td></tr>"
            + "<tr><td style=\"padding:12px 0;border-bottom:1px solid #dcedc8;\">"
            + "<div style=\"font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;\">Plot Number</div>"
            + "<div style=\"font-size:17px;font-weight:700;color:#2e7d32;\">&#127968; " + plotNumber + "</div>"
            + "</td></tr>"
            + "<tr><td style=\"padding:12px 0;\">"
            + "<div style=\"font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;\">Project Name</div>"
            + "<div style=\"font-size:17px;font-weight:700;color:#2e7d32;\">&#127979; " + projectName + "</div>"
            + "</td></tr>"
            + "</table></div>"

            // Next Steps
            + "<div style=\"background:#fafafa;border-radius:10px;padding:22px;margin-bottom:24px;\">"
            + "<div style=\"font-size:14px;font-weight:700;color:#333;margin-bottom:12px;\">&#128203; What happens next?</div>"
            + "<div style=\"font-size:13px;color:#555;line-height:2.4;\">"
            + "&#9989;&nbsp; Plot reserved under your name<br>"
            + "&#128222;&nbsp; Our team contacts you within <strong>24 hours</strong><br>"
            + "&#128196;&nbsp; Document verification begins<br>"
            + "&#128274;&nbsp; Funds held in escrow until ownership transfer"
            + "</div></div>"

            + "<div style=\"font-size:12px;color:#aaa;line-height:1.6;\">Keep your Reference Number safe — you'll need it for all future correspondence.</div>"
            + "</td></tr>"

            // Footer
            + "<tr><td style=\"background:#f1f8e9;border-radius:0 0 16px 16px;padding:18px 40px;text-align:center;\">"
            + "<div style=\"font-size:11px;color:#a5d6a7;\">&copy; 2025 Smart Plot Investment Platform &nbsp;&middot;&nbsp; Automated email — please do not reply</div>"
            + "</td></tr>"

            + "</table></td></tr></table></body></html>";
    }

    // ══════════════════════════════════════════════
    //  Core send — never throws
    // ══════════════════════════════════════════════
    private void sendHtmlEmail(String to, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "SPIP – Smart Plot Investment Platform");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("✅ Email sent successfully to: {}", to);
        } catch (Exception e) {
            log.warn("❌ Email sending failed (OTP printed above in console): {}", e.getMessage());
        }
    }
}
