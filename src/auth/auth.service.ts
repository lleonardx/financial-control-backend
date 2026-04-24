import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UsersService } from 'src/users/user.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService
  ) {}

  async register(dto: RegisterDto) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword
    });

    const accessToken = await this.generateToken(user._id.toString(), user.email);

    return {
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);

    if (!user) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }

    const passwordMatch = await bcrypt.compare(dto.password, user.password);

    if (!passwordMatch) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }

    const accessToken = await this.generateToken(user._id.toString(), user.email);

    return {
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    };
  }

  async me(userId: string) {
    const user = await this.usersService.findById(userId);

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      isActive: user.isActive
    };
  }

  private async generateToken(userId: string, email: string): Promise<string> {
    return this.jwtService.signAsync({
      sub: userId,
      email
    });
  }
}