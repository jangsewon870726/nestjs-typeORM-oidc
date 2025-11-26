import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('login')
  @UseGuards(AuthGuard('oidc'))
  login() {}

  @Get('callback')
  @UseGuards(AuthGuard('oidc'))
  callback(@Req() req: Request, @Res() res: Response) {
    // 1. OIDC 로그인 성공 (req.user에 User 엔티티 존재)

    // 2. 우리 서비스 전용 JWT 토큰 발급
    // (req.user 타입을 any로 캐스팅하는 건 Passport 타입 이슈 때문입니다)
    const jwt = this.authService.login(req.user as any);

    // 3. 토큰과 유저 정보를 함께 반환
    res.json({
      message: '로그인 성공!',
      token: jwt,
      user: req.user,
    });
  }
}
