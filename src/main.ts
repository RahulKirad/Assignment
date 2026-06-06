import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Allow frontend requests
  app.enableCors();

  await app.listen(process.env.PORT ?? 3000);

  console.log('🚀 Server running on http://localhost:3000');
}

bootstrap();