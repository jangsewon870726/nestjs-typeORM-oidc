import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';

// [Fix] 토큰의 Payload 타입을 정의 (AuthService.login에서 넣은 데이터 구조)
export interface JwtPayload {
  sub: string; // 유저 ID (UUID)
  username: string; // 유저 이름
  email: string; // 이메일
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private configService: ConfigService,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // [Fix] any 대신 위에서 정의한 인터페이스 사용
  async validate(payload: JwtPayload) {
    // 이제 payload.sub가 string임이 보장되므로 에러가 사라집니다.
    const user = await this.usersRepository.findOne({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('접근 권한이 없습니다.');
    }

    return user;
  }
}
