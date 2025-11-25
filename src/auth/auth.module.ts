import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Issuer, Client } from 'openid-client'; // Client 타입 import

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { OidcStrategy } from './oidc.strategy';
import { User } from '../users/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User]), PassportModule, ConfigModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    OidcStrategy,
    // [Fix] 비동기 팩토리 프로바이더 추가
    {
      provide: 'OIDC_CLIENT',
      useFactory: async (configService: ConfigService): Promise<Client> => {
        const issuerUrl = configService.getOrThrow<string>('OIDC_ISSUER');
        const issuer = await Issuer.discover(issuerUrl);

        return new issuer.Client({
          client_id: configService.getOrThrow<string>('OIDC_CLIENT_ID'),
          client_secret: configService.getOrThrow<string>('OIDC_CLIENT_SECRET'),
          redirect_uris: [
            configService.getOrThrow<string>('OIDC_CALLBACK_URL'),
          ],
          response_types: ['code'],
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: [AuthService],
})
export class AuthModule {}
