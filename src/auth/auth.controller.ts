import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express'; // Express 객체 직접 제어

@Controller('auth')
export class AuthController {
  // 1. 로그인 시작 URL: http://localhost:3000/auth/login
  @Get('login')
  @UseGuards(AuthGuard('oidc')) // OidcStrategy를 실행시켜 구글로 리다이렉트
  login() {
    // 여기는 실행되지 않습니다. (Guard가 가로채서 구글로 보냄)
  }

  // 2. 콜백 URL: http://localhost:3000/auth/callback
  @Get('callback')
  @UseGuards(AuthGuard('oidc')) // 구글에서 받은 코드로 토큰 교환 및 검증 수행
  callback(@Req() req: Request, @Res() res: Response) {
    // 여기까지 오면 인증 성공! req.user에 유저 정보가 들어있습니다.

    // 시니어 팁: 실제로는 여기서 JWT를 발급해서 쿠키에 굽습니다.
    // 지금은 눈으로 확인하기 위해 유저 정보를 화면에 뿌려줍니다.
    res.json({
      message: '로그인 성공!',
      user: req.user,
    });
  }
}
