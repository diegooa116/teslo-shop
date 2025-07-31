import { BeforeInsert, BeforeUpdate, Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { ProductImage } from './';
import { User } from '../../auth/entities/user.entity';



@Entity({ name: 'products' })
export class Product {

    @ApiProperty()
    @PrimaryGeneratedColumn('uuid')
    id: string;
    
    @ApiProperty()
    @Column('text',{ //! Tener cuidado si el tipo está soportado por el motor de db
        unique: true,
    }) 
    title: string;

    @ApiProperty()
    @Column('float',{
        default: 0,
    })
    price:number;

    @ApiProperty()
    @Column({
        type: 'text',
        nullable: true,
    })
    description: string;

    @ApiProperty()
    @Column('text',{
        unique: true,
    })
    slug: string;

    @ApiProperty()
    @Column('int',{
        default: 0,
    })
    stock: number;

    @ApiProperty()
    @Column('text',{
        array: true,
    })
    sizes: string[];

    @ApiProperty()
    @Column('text')
    gender: string;

    @ApiProperty()
    @Column('text',{
        array:true,
        default:[],
    })
    tags: string[];

    @ApiProperty()
    @OneToMany(
        () => ProductImage,
        ( productImage ) => productImage.product,
        { cascade: true, eager: true } //! Tener cuidado, puede afectar la integridad referencial (Solo aprendizaje)
    )
    images?: ProductImage[]

    @ManyToOne(
        () => User,
        ( user ) => user.product,
        { eager: true }
    )
    user: User;

    @BeforeInsert()
    checkSlugBeforeInsert(){
        
        this.slug = (this.slug ?? this.title)
            .toLowerCase()
            .replaceAll(' ', '_')
            .replaceAll("'", '');
    }

    @BeforeUpdate()
    checkSlugBeforeUpdate(){
       this.slug = this.slug
            .toLowerCase()
            .replaceAll(' ', '_')
            .replaceAll("'", '');
    }



}
