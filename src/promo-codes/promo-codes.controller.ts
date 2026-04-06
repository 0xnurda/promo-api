import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PromoCodesService } from './promo-codes.service';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { ActivatePromoCodeDto } from './dto/activate-promo-code.dto';

@Controller('promo-codes')
export class PromoCodesController {
  constructor(private readonly promoCodesService: PromoCodesService) {}

  // POST /promo-codes
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreatePromoCodeDto) {
    return this.promoCodesService.create(dto);
  }

  // GET /promo-codes
  @Get()
  findAll() {
    return this.promoCodesService.findAll();
  }

  // GET /promo-codes/:code
  @Get(':code')
  findOne(@Param('code') code: string) {
    return this.promoCodesService.findOne(code);
  }

  // POST /promo-codes/:code/activate
  @Post(':code/activate')
  @HttpCode(HttpStatus.CREATED)
  activate(
    @Param('code') code: string,
    @Body() dto: ActivatePromoCodeDto,
  ) {
    return this.promoCodesService.activate(code, dto);
  }
}
