import {
  Column,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrganizationEntity } from '../../organizations/entities/organization.entity';

@Entity('categories')
export class CategoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    unique: true,
  })
  name: string;
  @Column({
    type: 'varchar',
    unique: true,
  })
  slug: string;
  @Column({
    type: 'int',
  })
  level: number;

  @Column({
    type: 'boolean',
  })
  is_active: boolean;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  parent_id: string | null;

  @ManyToOne(() => CategoryEntity, (category) => category.subs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'parent_id' })
  parent: CategoryEntity | null;

  @OneToMany(() => CategoryEntity, (category) => category.parent)
  subs: CategoryEntity[];

  @ManyToMany(() => OrganizationEntity, (org) => org.categories)
  organizations: OrganizationEntity[];
}
