process.env.NODE_ENV ??= 'development';

import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { writeFileSync } from 'fs';
import { resolve } from 'path';
import { AppModule } from '../src/app.module';

async function exportOpenApi() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');

  const config = new DocumentBuilder()
    .setTitle('EcoBogotá API')
    .setDescription('REST API for EcoBogotá platform')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  const outArg = process.argv[2];
  const outputPath = resolve(
    process.cwd(),
    outArg ?? 'openapi.json',
  );

  writeFileSync(outputPath, `${JSON.stringify(document, null, 2)}\n`, 'utf8');
  console.log(`OpenAPI spec written to ${outputPath}`);

  await app.close();
}

void exportOpenApi().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
