import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express'; // [추가] Express Request 타입 임포트
import { User } from './user.entity';

@Controller('users')
export class UsersController {
  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  getProfile(@Req() req: Request): User {
    // [수정] req: any -> req: Request
    // Passport가 req 객체에 user를 심어줄 때 기본 타입은 Express.User입니다.
    // 이를 우리가 만든 User 엔티티 타입으로 단언(Assertion)하여 반환합니다.
    return req.user as User;
  }
}
