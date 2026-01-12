import { Model, Attributes, WhereOptions, FindOptions } from 'sequelize';
import Repository from '../utils/repository';

export class BaseService<
  T extends Model,
  TInput extends Partial<T['_creationAttributes']>
> {
  protected repository: Repository<T>;
  protected modelAttributes: Record<string, unknown>;

  constructor(repository: Repository<T>, modelAttributes: Record<string, unknown>) {
    this.repository = repository;
    this.modelAttributes = modelAttributes;
  }

  // Create a new entity
  async create(data: TInput): Promise<T> {
    try {
      // Use type coercion with 'as' only where absolutely necessary
      return await this.repository.create(data as T['_creationAttributes']);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Find all entities with optional filter
  async findAll(filter = {}): Promise<T[]> {
    try {
      const options: FindOptions<Attributes<T>> = { where: filter };
      return await this.repository.find(options);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Find entity by ID
  async findById(id: number): Promise<T | null> {
    try {
      return await this.repository.findById(id);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Update entity by ID
  async update(id: number, data: Partial<TInput>): Promise<T> {
    try {
      return await this.repository.update(id, data as Partial<T['_attributes']>);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Delete entity by ID
  async delete(id: number): Promise<boolean> {
    try {
      // Properly type the where options
      const whereOptions: WhereOptions<Attributes<T>> = {};
      // Use type assertion with unknown as intermediate step
      (whereOptions as unknown as Record<string, number>).id = id;

      return await this.repository.delete({ where: whereOptions });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Count entities with optional filter
  async count(filter = {}): Promise<number> {
    try {
      const options: FindOptions<Attributes<T>> = { where: filter };
      return await this.repository.count(options);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Find one entity with filter
  async findOne(filter = {}): Promise<T | null> {
    try {
      const options: FindOptions<Attributes<T>> = { where: filter };
      return await this.repository.findOne(options);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Handle errors
  private handleError(error: unknown): Error {
    console.error('Service error:', error);
    return error instanceof Error ? error : new Error('Unknown service error');
  }
}