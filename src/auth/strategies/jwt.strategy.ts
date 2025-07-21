import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { User } from '../entities/user.entity';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { ConfigService } from '@nestjs/config';


@Injectable()
export class JwtStrategy extends PassportStrategy( Strategy ){

    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        configService:ConfigService,
    ){
        super({
            secretOrKey: configService.get('JWT_SECRET') as string,
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        });
    }
    
    //* Se ejecutara siempre que el token sea válido y no haya expirado
    async validate( payload:JwtPayload ): Promise<User> {

        const { email } = payload;

        const user = await this.userRepository.findOneBy({ email });

        if( !user ) throw new UnauthorizedException('Token not valid');

        if( !user.isActive ) throw new UnauthorizedException('User is inactive, contact with an admin');

        return user; //* Regresar el usuario lo agrega a la request
        
    }

}