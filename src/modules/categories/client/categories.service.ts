import { Injectable } from '@nestjs/common';
import { CategoryCoreService } from '../category-core.service';

@Injectable()
export class CategoriesService extends CategoryCoreService {}
