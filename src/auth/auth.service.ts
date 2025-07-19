import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';
import { BcryptAdapter } from './adapters/bcrypt.adapter';


@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ){}

  async create(createUserDto: CreateUserDto) {
  
    try {

      const { password, ...userData } = createUserDto;

      const user = this.userRepository.create({
        ...userData,
        password: BcryptAdapter.hash(password)
      });

      await this.userRepository.save( user );

      return user;
      // TODO: Retornar el JWT de acceso

    } catch (error) {
      this.handleDBErrors( error );
    }
  }

  private handleDBErrors( error: any ): never {

    if( error.code === '23505') throw new BadRequestException( error.detail );

    console.log(error);

    throw new InternalServerErrorException('Please check server logs');
  }
  
}
