import { Category } from '../models';
import Repository from '../utils/repository';

export default class CategoryRepository extends Repository<Category> {
  constructor() {
    super(Category);
  }
}
