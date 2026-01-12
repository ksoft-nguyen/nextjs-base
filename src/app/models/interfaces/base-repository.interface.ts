/* eslint-disable @typescript-eslint/no-explicit-any */
import { CriteriaOptions, StepFunctionModel } from '../../types';
import { Col, Fn, Literal, MakeNullishOptional } from 'sequelize/types/utils';
import Sequelize, {
  AggregateOptions,
  Attributes,
  BulkCreateOptions,
  CreateOptions,
  DataType,
  FindAttributeOptions,
  FindOptions,
  Includeable,
  UpdateOptions,
  WhereOptions,
} from 'sequelize';

/**
 * Base repository interface.
 */
export interface IRepository<
  M extends Sequelize.Model,
  O extends CreateOptions<Attributes<M>> = CreateOptions<Attributes<M>>,
> {
  /**
   * Find a list of resources with pagination.
   *
   * @param options - The where condition for the query.
   * @param page - The page number.
   * @param limit - The maximum number of resources per page.
   * @param include - The related models to include in the query.
   * @returns An object containing the rows of resources and the total count.
   */
  paginate(
    options: FindOptions<Attributes<M> & any>,
    page: number,
    limit: number,
    include?: Includeable | Includeable[]
  ): Promise<{ rows: M[]; count: number }>;

  /**
   * Find a list of resources with pagination.
   *
   * @param filterData - The filter data for the query.
   * @param options - Additional options for the query.
   * @returns An object containing the rows of resources and the total count.
   */
  paginateByCriteria(filterData: any, options?: CriteriaOptions<M>): Promise<{ rows: M[]; count: number }>;

  /**
   * Find a list of resources.
   *
   * @param options - Where conditions.
   * @param include - Includeable.
   * @param attributes - Array of attributes.
   * @returns An array of resources.
   */
  find(
    options?: FindOptions<Attributes<M> & any>,
    include?: Includeable | Includeable[],
    attributes?: FindAttributeOptions
  ): Promise<M[]>;

  /**
   * Find a list of resources by criteria.
   *
   * @param filterData - The criteria to filter the resources.
   * @param options - Additional options for the criteria.
   * @param attributes - The attributes to include in the result.
   * @returns An array of the matching resources.
   */
  findByCriteria(filterData: any, options?: CriteriaOptions<M>, attributes?: FindAttributeOptions): Promise<M[]>;

  /**
   * Find one resource
   * @param options - where conditions
   * @param include - Includeable
   * @param attributes - FindAttributeOptions
   * @returns - Promise<M | null>
   */
  findOne(
    options?: FindOptions<Attributes<M> & any>,
    include?: Includeable | Includeable[],
    attributes?: FindAttributeOptions
  ): Promise<M | null>;

  /**
   * Find one resource by criteria
   * @param filterData - The filter criteria
   * @param options - The options for the criteria
   * @param attributes - The attributes to include in the result
   * @returns The found resource or null if not found
   */
  findOneByCriteria(
    filterData: any,
    options?: CriteriaOptions<M>,
    attributes?: FindAttributeOptions
  ): Promise<M | null>;

  /**
   * Find one resource or throw an error if not found.
   *
   * @param options - The find options.
   * @param include - The include options.
   * @returns The found resource or null.
   * @throws NotFoundError if the resource is not found.
   */
  findOneOrFail(options?: FindOptions<Attributes<M> & any>, include?: Includeable | Includeable[]): Promise<M>;

  /**
   * Find one resource or throw error
   * @param filterData - The filter data to search for the resource
   * @param options - The options to configure the search
   * @returns The found resource or null if not found
   * @throws NotFoundError if the resource is not found
   */
  findOneOrFailByCriteria(filterData: any, options?: CriteriaOptions<M>): Promise<M>;

  /**
   * Find a resource by its id.
   *
   * @param id - The id of the resource.
   * @param options - Additional options for the query.
   * @param include - Associations to include in the query.
   * @returns The found resource or null if not found.
   */
  findById(
    id: number,
    options?: Omit<FindOptions<Attributes<M>>, 'where'>,
    include?: Includeable | Includeable[]
  ): Promise<M | null>;

  /**
   * Find a resource by its ID or throw an error if not found.
   * @param id - The ID of the resource.
   * @param filterData - Additional data to filter the resource.
   * @param options - Options for the criteria.
   * @returns The found resource or null.
   */
  findByIdByCriteria(id: number, filterData: any, options?: CriteriaOptions<M>): Promise<M | null>;

  /**
   * Find a resource by its id or throw an error if not found.
   * @param id - The id of the resource to find.
   * @param options - Additional options for the query.
   * @param include - Associations to include in the query.
   * @returns The found resource.
   * @throws NotFoundError if the resource is not found.
   */
  findByIdOrFail(
    id: number,
    options?: Omit<FindOptions<Attributes<M>>, 'where'>,
    include?: Includeable | Includeable[]
  ): Promise<M>;

  /**
   * Find one resource by ID or throw an error if not found.
   * @param id The ID of the resource to find.
   * @param filterData Additional filtering options.
   * @param options Additional options for the criteria.
   * @returns The found resource.
   * @throws NotFoundError if no resource is found.
   */
  findByIdOrFailByCriteria(id: number, filterData: any, options?: CriteriaOptions<M>): Promise<M>;

  /**
   * Check if a resource exists or not.
   * @param options - The search conditions.
   * @returns A boolean indicating whether the resource exists or not.
   */
  exists(options?: FindOptions<Attributes<M>>): Promise<boolean>;

  /**
   * Create a new resource.
   *
   * @param data - The data to create the resource.
   * @param options - Additional options for creating the resource.
   * @returns The created resource.
   */
  create(
    data: MakeNullishOptional<M['_creationAttributes']>,
    options?: O
  ): Promise<O extends { returning: false } | { ignoreDuplicates: true } ? void : M>;

  /**
   * Create a new Step Function Model resource.
   *
   * @param data - The data object containing the attributes of the resource.
   * @returns A Promise that resolves to the created Step Function Model.
   */
  createStepFunctionModel(data: MakeNullishOptional<M['_creationAttributes']>): Promise<StepFunctionModel<M>>;

  /**
   * Get the first record matching the attributes or create it.
   * @param attributes - Object containing attributes to match the record.
   * @param values - Object containing values to update the record if it already exists.
   * @param updateIfExist - Boolean indicating whether to update the record if it already exists.
   * @returns Promise<M> - The matched or created record.
   */
  firstOrCreate(
    attributes: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    },
    values?: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    },
    updateIfExist?: boolean
  ): Promise<M>;

  /**
   * Updates or creates a record in the database with the given attributes and values.
   * If a record with the given attributes already exists, it will be updated with the new values.
   * If a record does not exist, a new record will be created with the given attributes and values.
   *
   * @param attributes - The attributes of the record to match.
   * @param values - The values to update or create the record with.
   * @returns The updated or newly created record.
   */
  updateOrCreate(
    attributes: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    },
    values?: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    }
  ): Promise<M>;

  /**
   * Multiple ureate or update a record matching the attributes, and fill it with values.
   *
   * @param array - An array of objects containing attributes and values.
   * @returns - A promise that resolves to an array of updated or created records.
   */
  multipleUpdateOrCreate(
    array: {
      attributes: MakeNullishOptional<M['_creationAttributes']>;
      values?: MakeNullishOptional<M['_creationAttributes']>;
    }[]
  ): Promise<M[]>;

  /**
   * Update a specified resource in storage.
   * @param id - The ID of the resource to update.
   * @param payload - The data to update the resource with.
   * @returns The updated resource.
   */
  update(
    id: number | M,
    payload: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    }
  ): Promise<M>;

  /**
   * Update a StepFunctionModel resource.
   *
   * @param id - The id of the resource to update.
   * @param payload - An object containing the updated attributes of the resource.
   * @returns An object containing the original and updated resource.
   */
  updateStepFunctionModel(
    id: number | M,
    payload: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    }
  ): Promise<StepFunctionModel<M>>;

  /**
   * Updates specified resources in storage.
   *
   * @param values - An object containing the values to be updated for each attribute.
   * @param options - Options for the update operation.
   * @returns A promise that resolves to an array containing the number of affected documents.
   */
  updateAll(
    values: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    },
    payload: UpdateOptions<Attributes<M>>
  ): Promise<[affectedCount: number]>;

  /**
   * Update resources that match the given conditions.
   *
   * @param where - The conditions for updating the resources.
   * @param payload - The new values to update the resources with.
   * @returns A promise that resolves to an array containing the number of affected resources.
   */
  updateWhere(
    where: WhereOptions<Attributes<M> & any>,
    payload: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    }
  ): Promise<[affectedCount: number]>;

  /**
   * Activates a specified resource from storage.
   *
   * @param id - The ID of the resource to activate.
   * @param field - The field to update in the resource (default is 'isActive').
   * @returns The updated resource.
   */
  active(id: number | M, field: string): Promise<M>;

  /**
   * Activate a specified resource from storage
   * @param where - The condition for activation
   * @param field - The field to update for activation (default: 'isActive')
   * @returns A Promise that resolves to the number of affected rows
   */
  activeWhere(where: WhereOptions<Attributes<M> & any>, field: string): Promise<[affectedCount: number]>;

  /**
   * Deactivate a specified resource from storage
   * @param id number
   * @param field string
   * @returns M
   */
  deactive(id: number | M, field: string): Promise<M>;

  /**
   * Deactivate a specified resource from storage
   * @param where - The condition for deactivation
   * @param field - The field to update for deactivation (default: 'isActive')
   * @returns A Promise that resolves to the number of affected rows
   */
  deactiveWhere(where: WhereOptions<Attributes<M> & any>, field: string): Promise<[affectedCount: number]>;

  /**
   * Remove a specified resource from storage by its id.
   *
   * @param id - The id of the resource to be removed.
   * @returns A boolean indicating whether the resource was successfully removed.
   */
  deleteById(id: number | number[]): Promise<boolean>;

  /**
   * Remove a specified resource from storage.
   * @param options - Where conditions.
   * @returns A boolean indicating whether the resource was successfully deleted.
   */
  delete(options: FindOptions<Attributes<M>>): Promise<boolean>;

  /**
   * Count the number of results based on the given options.
   * @param options - The where conditions.
   * @returns The number of results.
   */
  count(options: FindOptions<Attributes<M>>): Promise<number>;

  /**
   * Returns an array of a specific field from the database.
   *
   * @param options - The conditions to filter the results.
   * @param key - The name of the field to retrieve.
   * @returns An array of the specified field values.
   */
  pluck(options: FindOptions<Attributes<M>>, key: string): Promise<any[]>;

  /**
   * Create and insert multiple instances in bulk.
   *
   * @param records List of objects (key/value pairs) to create instances from
   * @param options Options for the bulk create operation
   * @param returningOptions Options for returning the created instances
   * @returns Promise that resolves to an array of created instances
   */
  bulkCreate(
    records: readonly MakeNullishOptional<M['_creationAttributes']>[],
    options?: BulkCreateOptions<Attributes<M>>,
    returningOptions?: Sequelize.FindOptions<Sequelize.Attributes<M>>
  ): Promise<M[]>;

  /**
   * Update multiple instances in bulk.
   *
   * @param records List of objects (key/value pairs) to create instances from
   * @param options Options for the bulk create operation
   * @param returningOptions Options for the find operation after bulk create
   * @returns Promise that resolves to an array of updated instances
   */
  bulkUpdate(
    records: readonly MakeNullishOptional<M['_creationAttributes']>[],
    options?: Sequelize.BulkCreateOptions<Sequelize.Attributes<M>> | undefined,
    returningOptions?: Sequelize.FindOptions<Sequelize.Attributes<M>>
  ): Promise<M[]>;

  /**
   * Find the maximum value of a field in the model's table.
   *
   * @param field - The field to find the maximum value of.
   * @param options - Optional parameters for the aggregation.
   * @returns The maximum value of the specified field.
   */
  max<T extends DataType | unknown>(
    field: keyof Sequelize.Attributes<M>,
    options?: AggregateOptions<T, Attributes<M>>
  ): Promise<T>;

  /**
   * Find the minimum value of a specified field in the model's table.
   *
   * @param field - The field for which to find the minimum value.
   * @param options - Additional options for the aggregate query.
   * @returns The minimum value of the specified field.
   */
  min<T extends DataType | unknown>(
    field: keyof Sequelize.Attributes<M>,
    options?: AggregateOptions<T, Attributes<M>>
  ): Promise<T>;

  /**
   * Find the sum of a specified field in the model attributes.
   *
   * @param field - The field to calculate the sum of.
   * @param options - Additional options for the sum calculation.
   * @returns The sum of the specified field.
   */
  sum<T extends DataType | unknown>(
    field: keyof Sequelize.Attributes<M>,
    options?: AggregateOptions<T, Attributes<M>>
  ): Promise<number>;
}
