import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';



@Entity()
export class Product {


    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column('text',{ //! Tener cuidado si el tipo está soportado por el motor de db
        unique: true,
    }) 
    title: string;


}
