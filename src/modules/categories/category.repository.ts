import { Inject, Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Repository } from 'typeorm';
import { CategoryEntity } from './entity/category.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class CategoryRepository {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly repo: Repository<CategoryEntity>,
  ) {}

  async upsert_category(
    slug: string,
    name: string,
    level: number = 1,
    parent_id: string | null = null,
  ) {
    const existing_category = await this.repo.findOneBy({
      slug: slug,
    });
    if (existing_category) {
      existing_category.name = name;
      existing_category.level = level;
      existing_category.parent_id = parent_id;
      await this.repo.save(existing_category);
      return existing_category;
    }
    const new_category = this.repo.create({
      name,
      slug,
      level,
      parent_id,
      is_active: true,
    } as CategoryEntity);
    return await this.repo.save(new_category);
  }
}
