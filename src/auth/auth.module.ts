import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { Issuer, Client } from 'openid-client';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { OidcStrategy } from './oidc.strategy';
import { JwtStrategy } from './jwt.strategy'; // [1. Import 확인]
import { User } from '../users/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule,
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1h' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    OidcStrategy,
    JwtStrategy, // [2. 여기가 핵심입니다! 이 줄이 빠져서 에러가 난 겁니다]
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
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
