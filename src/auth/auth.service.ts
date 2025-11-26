import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt'; // [추가]
import { User } from '../users/user.entity';

export interface OidcUserProfile {
  issuer: string;
  subject: string;
  email?: string;
  name?: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService, // [추가] JWT 서비스 주입
  ) {}

  async validateOidcLogin(profile: OidcUserProfile): Promise<User> {
    const { issuer, subject, email, name } = profile;
    let user = await this.usersRepository.findOne({
      where: { provider: issuer, providerId: subject },
    });
    if (!user) {
      user = this.usersRepository.create({
        provider: issuer,
        providerId: subject,
        email: email,
        name: name,
      });
    } else {
      if (email) user.email = email;
      if (name) user.name = name;
    }
    return this.usersRepository.save(user);
  }

  // [추가] 유저 객체를 받아서 JWT 토큰을 발행하는 메서드
  login(user: User) {
    const payload = {
      username: user.name,
      sub: user.id, // [중요] JWT 표준에서 sub는 고유 식별자(PK)를 의미합니다.
      email: user.email,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
