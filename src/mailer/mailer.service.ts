import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendSignupSuccess(email: string, name: string) {
    return this.mailerService.sendMail({
      to: email,
      subject: 'Welcome to Hospyta 🎉',
      html: `
        <h3>Welcome, ${name}</h3>
        <p>Your account has been created successfully.</p>
        <p>You can now log in and start using the platform.</p>
      `,
    });
  }

  async sendOtp(email: string, otp: string) {
    return this.mailerService.sendMail({
      to: email,
      subject:'Welcome to Hospyta 🎉',
      html: `
        <h3>Verification Code</h3>
        <p>Your OTP is:</p>
        <h2>${otp}</h2>
        <p>This code expires in 10 minutes.</p>
      `,
    });
  }
}
