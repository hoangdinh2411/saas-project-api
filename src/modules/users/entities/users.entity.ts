import { OrganizationEntity } from './../../organizations/entities/organization.entity';
import { Exclude } from 'class-transformer';
import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/base/base.entity';
import { ROLES } from '../../../common/enum/enums';

@Entity('user')
export class UserEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    length: 100,
    unique: true,
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 255,
  })
  password: string;

  @Column({
    enum: ROLES,
    default: ROLES.USER,
  })
  role: ROLES;

  @Column({ type: 'jsonb', nullable: true })
  avatar: {
    url: string;
    public_id: string;
    file_name: string;
  };

  @Column({
    type: 'boolean',
    default: false,
  })
  email_verified: boolean;

  @Column({
    type: 'text',
    nullable: true,
  })
  @Exclude()
  description: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  @Exclude()
  facebook: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  @Exclude()
  youtube: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  @Exclude()
  instagram: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  @Exclude()
  linkedin: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  @Exclude()
  verify_code: null | string;

  @OneToMany(() => OrganizationEntity, (organization) => organization.owner)
  organization: OrganizationEntity;
}
