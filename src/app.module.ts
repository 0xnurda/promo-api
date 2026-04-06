import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PromoCodesModule } from './promo-codes/promo-codes.module';
import { PromoCode } from './promo-codes/entities/promo-code.entity';
import { Activation } from './promo-codes/entities/activation.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USER', 'postgres'),
        password: config.get('DB_PASS', 'postgres'),
        database: config.get('DB_NAME', 'promo'),
        entities: [PromoCode, Activation],
        synchronize: true,
      }),
    }),
    PromoCodesModule,
  ],
})
export class AppModule {}
