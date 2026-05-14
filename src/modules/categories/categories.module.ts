import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryEntity } from './entity/category.entity';
import { AdminCategoriesController } from './admin/admin-categories.controller';
import { AdminCategoriesService } from './admin/admin-categories.service';
import { CategoriesController } from './client/categories.controller';
import { CategoriesService } from './client/categories.service';
import { CategoryRepository } from './category.repository';
import { CategoryCoreService } from './category-core.service';

@Module({
  imports: [TypeOrmModule.forFeature([CategoryEntity])],
  providers: [
    CategoryRepository,
    CategoryCoreService,
    AdminCategoriesService,
    CategoriesService,
  ],
  controllers: [AdminCategoriesController, CategoriesController],
  exports: [CategoryRepository, CategoryCoreService],
})
export class CategoriesModule {}
