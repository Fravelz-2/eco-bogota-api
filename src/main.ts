import './instrument';
import './bootstrap-env';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { join } from 'path';
import { AppModule } from './app.module';
import { RequestLoggingInterceptor } from './common/request-logging.interceptor';
import { ThrottlerExceptionFilter } from './common/throttler-exception.filter';
import { resolveCorsOrigins } from './config/security-env';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['log', 'error', 'warn', 'debug'],
    bodyParser: true,
  });
  app.set('trust proxy', 1);
  app.useBodyParser('json', { limit: '2.5mb' });
  app.useBodyParser('urlencoded', { limit: '2.5mb', extended: true });
  app.setGlobalPrefix('api/v1');
  const imageDriver = process.env.IMAGE_STORAGE_DRIVER ?? 'local';
  if (process.env.NODE_ENV !== 'production' && imageDriver !== 's3') {
    app.useStaticAssets(join(process.cwd(), 'uploads'), {
      prefix: '/uploads/',
    });
  }
  app.use(helmet());
  app.enableCors({
    origin: resolveCorsOrigins(),
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalInterceptors(new RequestLoggingInterceptor());
  app.useGlobalFilters(new ThrottlerExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('EcoBogotá API')
    .setDescription('REST API for EcoBogotá platform')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  if (process.env.NODE_ENV !== 'production') {
    SwaggerModule.setup('api/docs', app, document);
    logger.log(`Swagger docs at /api/docs`);
  }

  const port = process.env.PORT ?? 3001;
  await app.listen(port);
  logger.log(`Listening on port ${port}`);
}
void bootstrap();
