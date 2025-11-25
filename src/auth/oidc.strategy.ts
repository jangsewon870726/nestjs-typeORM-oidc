import { Injectable, Inject } from '@nestjs/common'; // Inject 추가
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Client, TokenSet } from 'openid-client';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';

@Injectable()
export class OidcStrategy extends PassportStrategy(Strategy, 'oidc') {
  // onModuleInit 제거 (필요 없음)

  constructor(
    @Inject('OIDC_CLIENT') client: Client, // [Fix] Module에서 만든 Client 주입받음
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      client: client, // [Fix] 진짜 객체를 넣으므로 에러 해결
      params: {
        redirect_uri: configService.getOrThrow<string>('OIDC_CALLBACK_URL'),
        scope: 'openid profile email',
      },
      passReqToCallback: false,
      usePKCE: false,
    });
  }

  async validate(tokenset: TokenSet, done: (err: any, user?: any) => void) {
    const claims = tokenset.claims();

    try {
      const user = await this.authService.validateOidcLogin({
        issuer: 'google',
        subject: claims.sub,
        email: claims.email,
        name: claims.name,
      });

      done(null, user);
    } catch (err) {
      done(err, false);
    }
  }
}
