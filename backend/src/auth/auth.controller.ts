
import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { Roles } from './decorators/roles.decorator.js';
import { RolesGuard } from './guards/roles.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

@Get('admin-test')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
adminTest() {
  return {
    message: 'Berhasil! Kamu memiliki akses admin PANENNARA.',
  };
}  

@Get('profile')
@UseGuards(JwtAuthGuard)
getProfile(@Request() req: any) {
  return {
    message: 'Token valid, akses berhasil',
    user: req.user,
  };
}

  @Post('register')
  register(@Body() data: RegisterDto) {
    return this.authService.register(data);
  }

  @Post('login')
  login(@Body() data: LoginDto) {
    return this.authService.login(data);
  }
}
