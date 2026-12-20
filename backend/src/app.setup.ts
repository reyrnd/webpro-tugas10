import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import express from 'express';
import helmet from 'helmet';

export function configureApp(app: INestApplication) {
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // Asal yang diizinkan, boleh lebih dari satu dipisah koma
  const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim());
  app.enableCors({
    origin: corsOrigin ?? ['http://localhost:3000', 'http://localhost:5173'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Inventaris Lab Robotik API')
    .setDescription(
      'Dokumentasi REST API & Interactive Test Client untuk Sistem Penyimpanan Barang Lab Robotik (Divisi AUV, ROV, KRSTI, KKI).',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Masukkan accessToken hasil dari POST /auth/login',
      },
      'jwt',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Scalar API Reference (Modern UI + Interactive Test Client) di /docs
  app.use(
    '/docs',
    apiReference({
      content: document,
      theme: 'kepler',
    }),
  );
}
