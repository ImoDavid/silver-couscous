import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { UserDocument } from '../users/schemas/user.schema';
import { PatientsService } from '../patients/patients.service';
import { DoctorsService } from '../doctors/doctors.service';
import { MailService } from '../mailer/mailer.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly doctorsService: DoctorsService,
    private readonly patientsService: PatientsService,
    private readonly mailService: MailService,
    private readonly jwtService: JwtService,
  ) {}

  // ===================== SIGNUP =====================
  async signup(dto: SignupDto) {
    const existingUser = await this.usersService.findByEmail(dto.email);

    if (existingUser) {
      throw new ConflictException('Email already in use');
    }

    // ---- Role-based validation ----
    if (!dto.firstName || !dto.lastName) {
      throw new BadRequestException('First name and last name are required');
    }

    if (dto.role === 'patient') {
      if (!dto.dateOfBirth)
        throw new BadRequestException('Date of birth is required');

      if (!dto.gender)
        throw new BadRequestException('Gender is required');
    }

    // ---- Create user ----
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.usersService.create({
      email: dto.email,
      password: hashedPassword,
      role: dto.role,
      isVerified: false,
    });

    // ---- Create profile ----
    let profile: any;

    if (dto.role === 'doctor') {
      profile = await this.doctorsService.create(user._id as string, {
        firstName: dto.firstName,
        lastName: dto.lastName,
        specialization: dto.specialization,
        phone: dto.phone,
      });
    }

    if (dto.role === 'patient') {
      profile = await this.patientsService.create(user._id as string, {
        firstName: dto.firstName,
        lastName: dto.lastName,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender,
      });
    }

    // ---- OTP ----
    const otp = "123456"

    await this.usersService.update(user._id as string, {
      otp,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 mins
    });

    //  await this.mailService.sendOtp(user.email, otp);

    return {
      
      message: 'Signup successful. OTP sent to email.',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      profile,
    };
  }

  // ===================== VERIFY OTP =====================
  async verifyOtp(email: string, otp: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) throw new BadRequestException('User not found');

    if (!user.otp || user.otp !== otp)
      throw new BadRequestException('Invalid OTP');

    if (user.otpExpiresAt < new Date())
      throw new BadRequestException('OTP expired');

    await this.usersService.update(user._id as string, {
      isVerified: true,
      otp: null,
      otpExpiresAt: null,
    });

    return {
      message: 'Account verified successfully',
    };
  }

  // ===================== LOGIN =====================
  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.password);

    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isVerified) {
      throw new UnauthorizedException('Account not verified');
    }

    return this.generateToken(user);
  }

  // ===================== TOKEN =====================
  private async generateToken(user: UserDocument) {
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const profile = await this.doctorsService.findByUserId(user._id.toString())

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        ...profile,
      },
    };
  }

  // ===================== HELPERS =====================
  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
