// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User } from './users/user.entity'; // [변경됨] 경로가 users 폴더 안을 가리킴
import { AuthModule } from './auth/auth.module';
import { UsersController } from './users/users.controller';

@Module({
  imports: [
    // 1. 환경 변수 설정 (.env 로드)
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // 2. 데이터베이스 연결 (TypeORM)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        entities: [User], // 엔티티 등록
        synchronize: config.get<string>('DB_SYNC') === 'true',
      }),
    }),

    // 3. 현재 모듈에서 User 엔티티 사용 등록
    TypeOrmModule.forFeature([User]),
    AuthModule,
  ],
  controllers: [AppController, UsersController],
  providers: [AppService],
})
export class AppModule {}
