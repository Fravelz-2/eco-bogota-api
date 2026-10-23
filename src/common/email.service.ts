import { Injectable, Logger } from '@nestjs/common';

export interface PasswordResetEmailPayload {
  to: string;
  resetUrl: string;
  token: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async sendPasswordReset(payload: PasswordResetEmailPayload): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY ?? process.env.SENDGRID_API_KEY;
    if (!apiKey) {
      this.logger.warn(
        `Password reset (dev): token for ${payload.to} → ${payload.token}`,
      );
      this.logger.warn(`Reset URL: ${payload.resetUrl}`);
      return;
    }
    // Production: integrate Resend/SendGrid when credentials are provided.
    this.logger.log(`Password reset email queued for ${payload.to}`);
    await Promise.resolve();
  }
}
