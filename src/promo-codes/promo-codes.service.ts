import {
  Injectable,
  NotFoundException,
  ConflictException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { PromoCode } from './entities/promo-code.entity';
import { Activation } from './entities/activation.entity';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { ActivatePromoCodeDto } from './dto/activate-promo-code.dto';

@Injectable()
export class PromoCodesService {
  constructor(
    @InjectRepository(PromoCode)
    private readonly promoCodeRepo: Repository<PromoCode>,
    @InjectRepository(Activation)
    private readonly activationRepo: Repository<Activation>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreatePromoCodeDto): Promise<PromoCode> {
    const existing = await this.promoCodeRepo.findOne({
      where: { code: dto.code },
    });
    if (existing) {
      throw new ConflictException(`Promo code "${dto.code}" already exists`);
    }

    const promoCode = this.promoCodeRepo.create({
      code: dto.code,
      discount: dto.discount,
      activationLimit: dto.activationLimit,
      expiresAt: new Date(dto.expiresAt),
    });
    return this.promoCodeRepo.save(promoCode);
  }

  findAll(): Promise<PromoCode[]> {
    return this.promoCodeRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(code: string): Promise<PromoCode> {
    const promoCode = await this.promoCodeRepo.findOne({ where: { code } });
    if (!promoCode) throw new NotFoundException(`Promo code "${code}" not found`);
    return promoCode;
  }

  async activate(
    code: string,
    dto: ActivatePromoCodeDto,
  ): Promise<Activation> {
    // Use a transaction + SELECT FOR UPDATE to prevent race conditions on the limit
    return this.dataSource.transaction(async (manager) => {
      const promoCode = await manager
        .getRepository(PromoCode)
        .createQueryBuilder('p')
        .setLock('pessimistic_write')
        .where('p.code = :code', { code })
        .getOne();

      if (!promoCode) {
        throw new NotFoundException(`Promo code "${code}" not found`);
      }

      if (new Date() > promoCode.expiresAt) {
        throw new UnprocessableEntityException('Promo code has expired');
      }

      const activationCount = await manager
        .getRepository(Activation)
        .count({ where: { promoCode: { id: promoCode.id } } });

      if (activationCount >= promoCode.activationLimit) {
        throw new UnprocessableEntityException(
          'Promo code activation limit reached',
        );
      }

      const duplicate = await manager.getRepository(Activation).findOne({
        where: { promoCode: { id: promoCode.id }, email: dto.email },
      });
      if (duplicate) {
        throw new ConflictException(
          `Email "${dto.email}" has already activated this promo code`,
        );
      }

      const activation = manager.getRepository(Activation).create({
        promoCode,
        email: dto.email,
      });
      return manager.getRepository(Activation).save(activation);
    });
  }
}
