import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  ManyToOne,
  OneToMany,
  JoinTable,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import slugify from 'slugify';
import { CategoryEntity } from '../../categories/entity/category.entity';
import { ORG_STATUS } from '../../../common/enum/enums';
import { UserEntity } from '../../users/entities/users.entity';

export class SniCode {
  code: string;
  name: string;
}

export class Address {
  postal_address: string;
  postal_code: string;
  city: string;
  country: string;
}

@Entity({ name: 'organizations' })
export class OrganizationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: false })
  slug: string;

  @Column({ nullable: false, unique: true })
  org_number: string;

  @Column({ nullable: true })
  phone_number?: string;

  @Column({ type: 'jsonb', nullable: true })
  sni_codes?: SniCode[];

  @Column({ type: 'jsonb', nullable: true })
  address?: Address;

  @Column({ type: 'uuid', nullable: false, unique: true })
  owner_id: string;

  @Column({ nullable: false })
  registered_date: string;

  // Many-to-many with Category through link table
  @ManyToMany(() => CategoryEntity, (category) => category.organizations)
  @JoinTable({
    name: 'organization_category_link',
    joinColumn: { name: 'organization_id' },
    inverseJoinColumn: { name: 'category_id' },
  })
  categories: CategoryEntity[];

  //   @OneToMany(() => Post, (post) => post.organization)
  //   posts: Post[];

  @ManyToOne(() => UserEntity, (user) => user.organization)
  owner: UserEntity;

  @BeforeInsert()
  @BeforeUpdate()
  generateSlug() {
    const name = `${this.name} ${this.org_number}`.trim();
    this.slug = slugify(name, { lower: true, strict: true });
  }
}
