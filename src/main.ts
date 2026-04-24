import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  app.enableCors();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true
    })
  );

  // 🔥 SWAGGER
  const config = new DocumentBuilder()
    .setTitle('FinancialControl API')
    .setDescription('API de controle financeiro')
    .setVersion('1.0')
    .addBearerAuth() // 🔐 JWT
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document);

  await app.listen(3001);

  console.log(`🚀 API: http://localhost:3001`);
  console.log(`📘 Swagger: http://localhost:3001/docs`);
}

bootstrap();