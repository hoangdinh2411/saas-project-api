import { InjectRepository } from '@nestjs/typeorm';
import { CategoryEntity } from './entity/category.entity';
import { CategoryRepository } from './category.repository';
import { Repository } from 'typeorm';

export class CategoryCoreService {
  constructor(
    protected readonly categoryRepo: CategoryRepository,
    @InjectRepository(CategoryEntity)
    protected readonly ormRepo: Repository<CategoryEntity>,
  ) {}
  findAll() {
    return this.ormRepo.find({
      relations: ['subs'],
      where: {
        level: 1,
        is_active: true,
      },
    });
  }
}
