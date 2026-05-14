import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { CategoryRepository } from '../category.repository';
import { GLOBAL_GOODS_TAXONOMY_CATEGORY } from '../data/category_data';
import slugify from 'slugify';
import { CategoryEntity } from '../entity/category.entity';
import { Repository } from 'typeorm';
import { CategoryCoreService } from '../category-core.service';
@Injectable()
export class AdminCategoriesService extends CategoryCoreService {
  constructor(
    categoryRepo: CategoryRepository,
    ormRepo: Repository<CategoryEntity>,
  ) {
    super(categoryRepo, ormRepo);
  }
  create(createCategoryDto: CreateCategoryDto) {
    return 'This action adds a new category';
  }

  async generate_categories() {
    for (
      let index = 0;
      index < GLOBAL_GOODS_TAXONOMY_CATEGORY.length;
      index++
    ) {
      const category_data = GLOBAL_GOODS_TAXONOMY_CATEGORY[index];
      const name = category_data.name;
      const slug = slugify(category_data.name, { lower: true, trim: true });
      const category = await this.categoryRepo.upsert_category(
        slug,
        name,
        category_data.level,
      );
      const subcategories_data = category_data.children;
      if (subcategories_data && subcategories_data.length > 0) {
        for (let index = 0; index < subcategories_data.length; index++) {
          const sub_category_data = subcategories_data[index];
          const sub_name = sub_category_data.name;
          const sub_slug = slugify(sub_category_data.name, {
            lower: true,
            trim: true,
          });
          await this.categoryRepo.upsert_category(
            sub_slug,
            sub_name,
            sub_category_data.level,
            category.id,
          );
        }
      }
    }
  }

  findOne(id: number) {
    return `This action returns a #${id} category`;
  }

  update(id: number, updateCategoryDto: UpdateCategoryDto) {
    return `This action updates a #${id} category`;
  }

  remove(id: number) {
    return `This action removes a #${id} category`;
  }
}
