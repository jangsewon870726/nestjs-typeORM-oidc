import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import session from 'express-session';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // OIDC Handshake를 위한 세션 설정
  app.use(
    session({
      secret: 'very-secret-key', // 실제 운영에선 .env에서 가져오세요
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 3600000,
      },
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
