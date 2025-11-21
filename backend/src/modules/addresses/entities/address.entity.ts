import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('addresses')
export class Address {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column('text')
  address: string;

  @Column()
  district: string;

  @Column()
  province: string;

  @Column({ length: 5 })
  postalCode: string;

  @Column({ default: false })
  isDefault: boolean;

  @Column({ nullable: true })
  label: string; // e.g., "บ้าน", "ที่ทำงาน"

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

