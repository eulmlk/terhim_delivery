import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Create a Nest application
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Swagger Configuration
  const config = new DocumentBuilder()
    .setTitle('My API')
    .setDescription('API Documentation')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT', // Optional, but indicates the expected format
      },
      'token', // Security name used for `@ApiBearerAuth`
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document); // Swagger available at /api-docs

  // Export Swagger JSON automatically on app startup
  require('fs').writeFileSync(
    'swagger.json',
    JSON.stringify(document, null, 2),
  );

  // Start listening on the specified port or default to 8080
  await app.listen(process.env.PORT ?? 8080);
}

// Bootstrap the application
bootstrap();
