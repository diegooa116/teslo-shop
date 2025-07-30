import { TypeOrmModule } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';

import { AuthModule } from './../auth/auth.module';

import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

import { Product,ProductImage } from './entities';



@Module({
  controllers: [ProductsController],
  providers: [ProductsService],
  imports:[ 
    TypeOrmModule.forFeature([Product,ProductImage]),
    AuthModule
  ],
  exports:[ 
    ProductsService,
    TypeOrmModule //* Para usar en otros módulos los repositorios (Product y ProductImage) solo si se requiere trabajar con ellos en otra parte.
  ]
})
export class ProductsModule {}
