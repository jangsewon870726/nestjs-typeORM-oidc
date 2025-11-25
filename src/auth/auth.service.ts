import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';

// [Fix 1] 입력 데이터의 모양(Interface)을 정의합니다. (Java의 DTO 역할)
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
  ) {}

  // [Fix 2] 'any' 대신 위에서 만든 인터페이스를 타입으로 지정
  async validateOidcLogin(profile: OidcUserProfile): Promise<User> {
    const { issuer, subject, email, name } = profile;

    // 1. 기존 유저 찾기 (발급자 + 고유ID 조합)
    let user = await this.usersRepository.findOne({
      where: { provider: issuer, providerId: subject },
    });

    // 2. 없으면 회원가입 (Create)
    if (!user) {
      user = this.usersRepository.create({
        provider: issuer,
        providerId: subject,
        email: email, // email이 undefined면 DB 설정에 따라 null로 들어감
        name: name,
      });
    } else {
      // 3. 있으면 정보 업데이트 (Update)
      // (값이 있는 경우에만 업데이트 하도록 안전장치 추가)
      if (email) user.email = email;
      if (name) user.name = name;
    }

    return this.usersRepository.save(user);
  }
}
