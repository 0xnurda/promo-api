import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { PromoCode } from './promo-code.entity';

@Entity('activations')
@Unique(['promoCode', 'email']) // one email per promo code
export class Activation {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => PromoCode, (p) => p.activations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'promo_code_id' })
  promoCode: PromoCode;

  @Column()
  email: string;

  @CreateDateColumn()
  activatedAt: Date;
}
