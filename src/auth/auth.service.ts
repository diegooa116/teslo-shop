import { BadRequestException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';


import { BcryptAdapter } from './adapters/bcrypt.adapter';
import { User } from './entities/user.entity';
import { CreateUserDto, LoginUserDto } from './dto';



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

  async login(loginUserDto: LoginUserDto) {

    const { password, email } = loginUserDto;

    const user = await this.userRepository.findOne({
      where: { email },
      select: { email: true, password: true },
    });

    if ( !user ) throw new UnauthorizedException('Credentials are not valid');

    if ( !BcryptAdapter.compare( password, user.password )) throw new UnauthorizedException('Credentials are not valid');

    return user;
    //TODO: retornar el JWT
  }

  private handleDBErrors( error: any ): never {

    if( error.code === '23505') throw new BadRequestException( error.detail );

    console.log(error);

    throw new InternalServerErrorException('Please check server logs');
  }
  
}
