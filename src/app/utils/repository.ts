/* eslint-disable @typescript-eslint/no-explicit-any */
import { Col, Fn, Literal, MakeNullishOptional } from 'sequelize/types/utils';
import Sequelize, {
  Attributes,
  FindAttributeOptions,
  FindOptions,
  Includeable,
  UpdateOptions,
  WhereOptions,
  AggregateOptions,
  DataType,
  Model,
  ModelStatic,
  CreateOptions,
  DestroyOptions,
  Op,
} from 'sequelize';
import Criteria from './criteria';
import { NotFoundError } from './response';
import { CriteriaOptions, IncludeOptions, StepFunctionModel } from '@/app/types';
import { IRepository } from '@/app/models/interfaces/base-repository.interface';

interface IStaticModel<M extends Model> extends ModelStatic<M> {
  INCLUDE_OPTIONS?: IncludeOptions;
}

export default abstract class Repository<
  M extends Model,
  O extends CreateOptions<Attributes<M>> = CreateOptions<Attributes<M>>
> implements IRepository<M>
{
  protected readonly model!: IStaticModel<M>;

  constructor(model: IStaticModel<M>) {
    this.model = model;
  }

  /**
   * Find a list of resources with pagination.
   *
   * @param options - The where condition for the query.
   * @param page - The page number.
   * @param limit - The maximum number of resources per page.
   * @param include - The related models to include in the query.
   * @returns An object containing the rows of resources and the total count.
   */
  public async paginate(
    options?: FindOptions<Attributes<M> & any>,
    page?: string | number,
    limit?: string | number,
    include?: Includeable | Includeable[]
  ): Promise<{ rows: M[]; count: number }> {
    // Default order is updatedAt descending
    if (options && !options?.order) {
      options.order = [['updatedAt', 'DESC']];
    }
    if (limit === 'unlimited') {
      // If the limit is set to 'unlimited', return all resources without pagination.
      const rows = await this.model.findAll({
        ...options,
        ...(include && { include }),
      });
      return { rows, count: 0 };
    }

    // Convert the limit and page values to numbers if they are provided.
    limit = limit ? Number(limit) : 10;
    page = page ? Number(page) : 1;

    // Perform the query with pagination.
    return await this.model.findAndCountAll({
      ...options,
      ...(include && { include }),
      offset: (page - 1) * limit,
      limit,
    });
  }

  /**
   * Find a list of resources with pagination.
   *
   * @param filterData - The filter data for the query.
   * @param options - Additional options for the query.
   * @returns An object containing the rows of resources and the total count.
   */
  public async paginateByCriteria(
    filterData: any,
    options?: CriteriaOptions<M>
  ): Promise<{ rows: M[]; count: number }> {
    // Destructure the filterData object and set default values for page and limit
    const { page: _page, limit: _limit, ...filters } = filterData ?? {};
    let limit = _limit;
    let page = _page;

    // Searching
    if (filters?.searchBy && filters?.searchKey) {
      let searchByInput: string[] = [];

      try {
        if (typeof filters.searchBy === 'string') {
          if (filters.searchBy.startsWith('[') && filters.searchBy.endsWith(']')) {
            searchByInput = JSON.parse(filters.searchBy);
          } else {
            searchByInput = filters.searchBy.split(',').map((field: any) => field.trim());
          }
        } else if (Array.isArray(filters.searchBy)) {
          searchByInput = filters.searchBy;
        }
      } catch (error) {
        console.error('Error parsing searchBy:', error);
        if (typeof filters.searchBy === 'string') {
          searchByInput = filters.searchBy.split(',').map((field: any) => field.trim());
        }
      }

      const searchKey = filters.searchKey;

      if (searchByInput.length > 0 && searchKey.length > 0) {
        // Separate direct model fields from related table fields
        const directFields = searchByInput.filter((field) => !field.includes('.'));
        const relatedFields = searchByInput.filter((field) => field.includes('.'));

        const whereConditions = [];

        // Add direct model field conditions
        if (directFields.length > 0) {
          const directConditions = directFields.map((field) => ({
            [field]: {
              [Op.like]: `%${searchKey}%`,
            },
          }));
          whereConditions.push(...directConditions);
        }

        // Add related field conditions using the correct syntax
        if (relatedFields.length > 0) {
          const relatedConditions = relatedFields.map((field) => ({
            [`$${field}$`]: {
              [Op.like]: `%${searchKey}%`,
            },
          }));
          whereConditions.push(...relatedConditions);
        }

        const searchCondition = { [Op.or]: whereConditions };

        if (options && options?.where) {
          options.where = {
            [Op.and]: [options.where, searchCondition],
          };
        } else {
          const newOptions: CriteriaOptions<M> = { where: searchCondition };
          options = { ...options, ...newOptions };
        }
      }
      delete filters.searchBy;
      delete filters.searchKey;
    }

    // Default order is updatedAt descending
    if (!filters['orderBy']) {
      filters['orderBy'] = 'updatedAt,DESC';
    }

    // Create a new Criteria instance with the filters and options
    const criteria = new Criteria<M>(filters, this.model.INCLUDE_OPTIONS, options);

    await criteria.parseQuery();
    // Get the criteria options
    const criteriaOptions = criteria.getCriteria();

    // After getting criteriaOptions, disable subQuery for related field searches

    // Check if we have related field searches and disable subQuery
    const hasRelatedFieldSearch = options?.where && JSON.stringify(options.where).includes('$');
    if (hasRelatedFieldSearch) {
      criteriaOptions.subQuery = false;
    }
    // If limit is set to 'unlimited', return all rows
    if (limit === 'unlimited') {
      const rows = await this.model.findAll(criteriaOptions);
      return { rows, count: rows.length };
    }

    // Convert limit and page to numbers and set default values if not provided
    limit = limit ? Number(limit) : 10;
    page = page ? Number(page) : 1;

    // Find and count all rows with pagination
    const [data, count] = await Promise.all([
      this.model.findAll({
        ...criteriaOptions,
        offset: (page - 1) * limit,
        limit,
      }),
      this.model.count({
        ...criteriaOptions,
        distinct: true,
        col: 'id',
      }),
    ]);

    return { rows: data, count };
  }

  /**
   * Find a list of resources.
   *
   * @param options - Where conditions.
   * @param include - Includeable.
   * @param attributes - Array of attributes.
   * @returns An array of resources.
   */
  public async find(
    options?: FindOptions<Attributes<M> & any>,
    include?: Includeable | Includeable[],
    attributes?: FindAttributeOptions
  ): Promise<M[]> {
    // Use the findAll method of the model to find resources
    // with the specified options, include, and attributes.
    return await this.model.findAll({
      ...options,
      ...(include && { include }),
      ...(attributes && { attributes }),
    });
  }

  /**
   * Find a list of resources by criteria.
   *
   * @param filterData - The criteria to filter the resources.
   * @param options - Additional options for the criteria.
   * @param attributes - The attributes to include in the result.
   * @returns An array of the matching resources.
   */
  public async findByCriteria(
    filterData: any,
    options?: CriteriaOptions<M>,
    attributes?: FindAttributeOptions
  ): Promise<M[]> {
    // Default order is updatedAt descending
    if (!filterData['orderBy']) {
      filterData['orderBy'] = 'updatedAt,DESC';
    }

    // Create a new criteria instance with the provided filter data, include options, and additional options.
    const criteria = new Criteria<M>(filterData, this.model.INCLUDE_OPTIONS, options);
    await criteria.parseQuery();
    // Get the criteria options from the criteria instance.
    const criteriaOptions = criteria.getCriteria();

    // Find all resources that match the criteria options, including the provided attributes if any.
    return await this.model.findAll({
      ...criteriaOptions,
      ...(attributes && { attributes }),
    });
  }

  /**
   * Find one resource
   * @param options - where conditions
   * @param include - Includeable
   * @param attributes - FindAttributeOptions
   * @returns - Promise<M | null>
   */
  public async findOne(
    options?: FindOptions<Attributes<M> & any>,
    include?: Includeable | Includeable[],
    attributes?: FindAttributeOptions
  ): Promise<M | null> {
    // Find one resource using the model's findOne method
    return await this.model.findOne({
      ...options,
      ...(include && { include }),
      ...(attributes && { attributes }),
    });
  }

  /**
   * Find one resource by criteria
   * @param filterData - The filter criteria
   * @param options - The options for the criteria
   * @param attributes - The attributes to include in the result
   * @returns The found resource or null if not found
   */
  public async findOneByCriteria(
    filterData: any = {},
    options?: CriteriaOptions<M>,
    attributes?: FindAttributeOptions
  ): Promise<M | null> {
    // Create a new Criteria object with the filter data, include options, and options
    const criteria = new Criteria<M>(filterData, this.model.INCLUDE_OPTIONS, options);
    await criteria.parseQuery();
    // Get the criteria options from the Criteria object
    const criteriaOptions = criteria.getCriteria();

    // Find one resource using the criteria options and attributes
    return await this.model.findOne({
      ...criteriaOptions,
      ...(attributes && { attributes }),
    });
  }

  /**
   * Find one resource or throw an error if not found.
   *
   * @param options - The find options.
   * @param include - The include options.
   * @returns The found resource or null.
   * @throws NotFoundError if the resource is not found.
   */
  public async findOneOrFail(
    options?: FindOptions<Attributes<M> & any>,
    include?: Includeable | Includeable[]
  ): Promise<M> {
    // Find the resource using the provided options and include.
    const doc = await this.model.findOne({
      ...options,
      ...(include && { include }),
    });

    // If the resource is not found, throw a NotFoundError.
    if (!doc) {
      throw new NotFoundError('Not Found');
    }

    // Return the found resource.
    return doc;
  }

  /**
   * Find one resource or throw error
   * @param filterData - The filter data to search for the resource
   * @param options - The options to configure the search
   * @returns The found resource or null if not found
   * @throws NotFoundError if the resource is not found
   */
  public async findOneOrFailByCriteria(filterData: any = {}, options?: CriteriaOptions<M>): Promise<M> {
    // Create a new criteria object with the given filter data, include options, and search options
    const criteria = new Criteria<M>(filterData, this.model.INCLUDE_OPTIONS, options);
    await criteria.parseQuery();
    // Get the search criteria from the criteria object
    const criteriaOptions = criteria.getCriteria();
    // Find the resource based on the search criteria
    const doc = await this.model.findOne(criteriaOptions);
    // Throw a NotFoundError if the resource is not found
    if (!doc) {
      throw new NotFoundError('Not Found');
    }
    // Return the found resource
    return doc;
  }

  /**
   * Find a resource by its id.
   *
   * @param id - The id of the resource.
   * @param options - Additional options for the query.
   * @param include - Associations to include in the query.
   * @returns The found resource or null if not found.
   */
  public async findById(
    id: number,
    options?: Omit<FindOptions<Attributes<M>>, 'where'>,
    include?: Includeable | Includeable[]
  ): Promise<M | null> {
    // Use the `findByPk` method of the model to find the resource by its id.
    return await this.model.findByPk(id, {
      ...options,
      ...(include && { include }),
    });
  }

  /**
   * Find a resource by its ID or throw an error if not found.
   * @param id - The ID of the resource.
   * @param filterData - Additional data to filter the resource.
   * @param options - Options for the criteria.
   * @returns The found resource or null.
   */
  public async findByIdByCriteria(
    id: number | string,
    filterData: any = {},
    options?: CriteriaOptions<M>
  ): Promise<M | null> {
    // Create a new criteria instance with the given filter data, include options, and criteria options.
    const criteria = new Criteria<M>(filterData, this.model.INCLUDE_OPTIONS, options);
    await criteria.parseQuery();
    // Get the final criteria options to be used in the find operation.
    const criteriaOptions = criteria.getCriteria();
    // Find the resource by its primary key using the criteria options.
    return await this.model.findByPk(id, criteriaOptions);
  }

  /**
   * Find a resource by its id or throw an error if not found.
   * @param id - The id of the resource to find.
   * @param options - Additional options for the query.
   * @param include - Associations to include in the query.
   * @returns The found resource.
   * @throws NotFoundError if the resource is not found.
   */
  public async findByIdOrFail(
    id: number | string,
    options?: Omit<FindOptions<Attributes<M>>, 'where'>,
    include?: Includeable | Includeable[]
  ): Promise<M> {
    // Find the resource by its id
    const doc = await this.model.findByPk(id, {
      ...options,
      ...(include && { include }),
    });

    // If the resource is not found, throw a NotFoundError
    if (!doc) {
      throw new NotFoundError('Not Found');
    }

    // Return the found resource
    return doc;
  }

  /**
   * Find one resource by ID or throw an error if not found.
   * @param id The ID of the resource to find.
   * @param filterData Additional filtering options.
   * @param options Additional options for the criteria.
   * @returns The found resource.
   * @throws NotFoundError if no resource is found.
   */
  public async findByIdOrFailByCriteria(id: number, filterData: any = {}, options?: CriteriaOptions<M>): Promise<M> {
    // Create a criteria object with the provided filter data, include options, and additional options.
    const criteria = new Criteria<M>(filterData, this.model.INCLUDE_OPTIONS, options);
    await criteria.parseQuery();
    // Get the criteria options from the criteria object.
    const criteriaOptions = criteria.getCriteria();
    // Find the resource by the ID and criteria options.
    const doc = await this.model.findByPk(id, criteriaOptions);
    // Throw an error if no resource is found.
    if (!doc) {
      throw new NotFoundError('Not Found');
    }
    // Return the found resource.
    return doc;
  }

  /**
   * Check if a resource exists or not.
   * @param options - The search conditions.
   * @returns A boolean indicating whether the resource exists or not.
   */
  public async exists(options?: FindOptions<Attributes<M>>): Promise<boolean> {
    // Find one document that matches the search conditions
    const doc = await this.findOne(options);

    // If a document is found, return true. Otherwise, return false.
    return !!doc;
  }

  /**
   * Create a new resource.
   *
   * @param data - The data to create the resource.
   * @param options - Additional options for creating the resource.
   * @returns The created resource.
   */
  public async create(data: MakeNullishOptional<M['_creationAttributes']>, options?: O): Promise<M> {
    // Use the `create` method of the model to create the resource.
    return (await this.model.create(data, options)) as M;
  }

  /**
   * Create a new Step Function Model resource.
   *
   * @param data - The data object containing the attributes of the resource.
   * @returns A Promise that resolves to the created Step Function Model.
   */
  public async createStepFunctionModel(
    data: MakeNullishOptional<M['_creationAttributes']>
  ): Promise<StepFunctionModel<M>> {
    // Create a new model using the provided data
    const createdModel = await this.model.create(data);

    // Return an object with the original and updated models
    return {
      original: null,
      updated: createdModel,
    };
  }

  /**
   * Get the first record matching the attributes or create it.
   * @param attributes - Object containing attributes to match the record.
   * @param values - Object containing values to update the record if it already exists.
   * @param updateIfExist - Boolean indicating whether to update the record if it already exists.
   * @returns Promise<M> - The matched or created record.
   */
  public async firstOrCreate(
    attributes: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    },
    values?: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    },
    updateIfExist?: boolean
  ): Promise<M> {
    let doc = await this.findOne({ where: attributes });
    if (doc) {
      if (updateIfExist && values) {
        doc = await this.update(doc, values);
      }
      return doc;
    }
    return await this.create({
      ...attributes,
      ...values,
    } as MakeNullishOptional<M['_creationAttributes']>);
  }

  /**
   * Updates or creates a record in the database with the given attributes and values.
   * If a record with the given attributes already exists, it will be updated with the new values.
   * If a record does not exist, a new record will be created with the given attributes and values.
   *
   * @param attributes - The attributes of the record to match.
   * @param values - The values to update or create the record with.
   * @returns The updated or newly created record.
   */
  public async updateOrCreate(
    attributes: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    },
    values?: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    }
  ): Promise<M> {
    return await this.firstOrCreate(attributes, values, true);
  }

  /**
   * Multiple ureate or update a record matching the attributes, and fill it with values.
   *
   * @param array - An array of objects containing attributes and values.
   * @returns - A promise that resolves to an array of updated or created records.
   */
  public async multipleUpdateOrCreate(
    array: {
      attributes: MakeNullishOptional<M['_creationAttributes']>;
      values?: MakeNullishOptional<M['_creationAttributes']>;
    }[]
  ): Promise<M[]> {
    // Create an array of promises by mapping over the input array
    const promises = array.map((item) => this.updateOrCreate(item.attributes, item.values));

    // Return a promise that resolves to an array of updated or created records
    return await Promise.all(promises);
  }

  /**
   * Update a specified resource in storage.
   * @param id - The ID of the resource to update.
   * @param payload - The data to update the resource with.
   * @returns The updated resource.
   */
  public async update(
    id: number | M,
    payload: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    }
  ): Promise<M> {
    let doc: M | null;

    // If the id is a number, find the resource by its id
    // Otherwise, assume the id is the resource object itself
    if (typeof id === 'number') {
      doc = (await this.findByIdOrFail(id)) as M;
    } else {
      doc = id;
    }

    // Update the resource with the payload
    const updatedDoc = await doc.update(payload);
    return updatedDoc;
  }

  /**
   * Update a StepFunctionModel resource.
   *
   * @param id - The id of the resource to update.
   * @param payload - An object containing the updated attributes of the resource.
   * @returns An object containing the original and updated resource.
   */
  public async updateStepFunctionModel(
    id: number | M,
    payload: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    }
  ): Promise<StepFunctionModel<M>> {
    let doc: M;

    // If the id is a number, find the resource by id
    if (typeof id === 'number') {
      doc = (await this.findByIdOrFail(id)) as M;
    } else {
      // If the id is not a number, it is assumed to be the resource itself
      doc = id;
    }

    // Convert the resource to JSON and store it as the original resource
    const original = doc.toJSON();

    // Update the resource with the provided payload
    const updatedDoc = await doc.update(payload);

    // Create an object containing the original and updated resource
    const result: { original: M; updated: M } = {
      original,
      updated: updatedDoc,
    };

    // Return the result
    return result;
  }

  /**
   * Updates specified resources in storage.
   *
   * @param values - An object containing the values to be updated for each attribute.
   * @param options - Options for the update operation.
   * @returns A promise that resolves to an array containing the number of affected documents.
   */
  public async updateAll(
    values: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    },
    options: UpdateOptions<Attributes<M>>
  ): Promise<[affectedCount: number]> {
    // Update the documents in the storage using the specified values and options
    const updatedDocs = await this.model.update(values, options);
    // Return the number of affected documents
    return updatedDocs;
  }

  /**
   * Update resources that match the given conditions.
   *
   * @param where - The conditions for updating the resources.
   * @param payload - The new values to update the resources with.
   * @returns A promise that resolves to an array containing the number of affected resources.
   */
  public async updateWhere(
    where: WhereOptions<Attributes<M>>,
    payload: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    }
  ): Promise<[affectedCount: number]> {
    return await this.model.update(payload, { where });
  }

  /**
   * Activates a specified resource from storage.
   *
   * @param id - The ID of the resource to activate.
   * @param field - The field to update in the resource (default is 'isActive').
   * @returns The updated resource.
   */
  public async active(id: number | M, field = 'isActive'): Promise<M> {
    let doc: M | null;

    if (typeof id === 'number') {
      doc = (await this.findByIdOrFail(id)) as M;
    } else {
      doc = id;
    }

    const updatedDoc = await doc.update({ [field]: true });

    return updatedDoc;
  }

  /**
   * Activate a specified resource from storage
   * @param where - The condition for activation
   * @param field - The field to update for activation (default: 'isActive')
   * @returns A Promise that resolves to the number of affected rows
   */
  public async activeWhere(
    where: WhereOptions<Attributes<M> & any>,
    field = 'isActive'
  ): Promise<[affectedCount: number]> {
    // Update the specified field to false for the given condition
    return await this.model.update({ [field]: true } as MakeNullishOptional<M['_creationAttributes']>, { where });
  }

  /**
   * Deactivate a specified resource from storage
   * @param id number
   * @param field string
   * @returns M
   */
  public async deactive(id: number | M, field = 'isActive'): Promise<M> {
    let doc: M | null;
    if (typeof id === 'number') {
      doc = (await this.findById(id)) as M;
    } else {
      doc = id;
    }
    const updatedDoc = await doc.update({ [field]: false });
    return updatedDoc;
  }

  /**
   * Deactivate a specified resource from storage
   * @param where - The condition for deactivation
   * @param field - The field to update for deactivation (default: 'isActive')
   * @returns A Promise that resolves to the number of affected rows
   */
  public async deactiveWhere(
    where: WhereOptions<Attributes<M> & any>,
    field = 'isActive'
  ): Promise<[affectedCount: number]> {
    // Update the specified field to false for the given condition
    return await this.model.update({ [field]: false } as MakeNullishOptional<M['_creationAttributes']>, { where });
  }

  /**
   * Remove a specified resource from storage by its id.
   *
   * @param id - The id of the resource to be removed.
   * @returns A boolean indicating whether the resource was successfully removed.
   */
  public async deleteById(id: number | number[]): Promise<boolean> {
    // Create the where options for deleting the resource.
    const whereOptions = { where: { id } } as unknown as DestroyOptions<Attributes<M>>;

    // Delete the resource from the database and get the number of deleted options.
    const deletedOptionCount = await this.model.destroy(whereOptions);

    // Return true if at least one option was deleted, otherwise return false.
    return !!deletedOptionCount;
  }

  /**
   * Remove a specified resource from storage.
   * @param options - Where conditions.
   * @returns A boolean indicating whether the resource was successfully deleted.
   */
  public async delete(options: DestroyOptions<Attributes<M>>): Promise<boolean> {
    // Delete the specified resource from the storage.
    const deletedOptionCount = await this.model.destroy(options);

    // Return a boolean indicating whether the resource was successfully deleted.
    return !!deletedOptionCount;
  }

  /**
   * Count the number of results based on the given options.
   * @param options - The where conditions.
   * @returns The number of results.
   */
  public async count(options: Sequelize.FindOptions<Sequelize.Attributes<M>>): Promise<number> {
    // Return the result of counting the number of results using the model and options.
    return await this.model.count(options);
  }

  /**
   * Returns an array of a specific field from the database.
   *
   * @param options - The conditions to filter the results.
   * @param key - The name of the field to retrieve.
   * @returns An array of the specified field values.
   */
  public async pluck(options: Sequelize.FindOptions<Sequelize.Attributes<M>>, key: string): Promise<any[]> {
    // Retrieve the records from the database
    const records = await this.model.findAll({
      ...options,
      attributes: [key],
      raw: true,
    });

    // Extract the specified field values from the records
    const fieldValues = records.map((doc: M) => (doc as any)[key]);

    return fieldValues;
  }

  /**
   * Create and insert multiple instances in bulk.
   *
   * @param records List of objects (key/value pairs) to create instances from
   * @param options Options for the bulk create operation
   * @param returningOptions Options for returning the created instances
   * @returns Promise that resolves to an array of created instances
   */
  public async bulkCreate(
    records: readonly MakeNullishOptional<M['_creationAttributes']>[],
    options?: Sequelize.BulkCreateOptions<Sequelize.Attributes<M>> | undefined,
    returningOptions?: Sequelize.FindOptions<Sequelize.Attributes<M>>
  ): Promise<M[]> {
    const createdDocs = await this.model.bulkCreate(records, options);

    // Check if the returning option is enabled
    if (options?.returning === true) {
      const result = await this.find(returningOptions);
      return result;
    }

    // Return the created instances if returning option is not enabled
    return createdDocs;
  }

  /**
   * Update multiple instances in bulk.
   *
   * @param records List of objects (key/value pairs) to create instances from
   * @param options Options for the bulk create operation
   * @param returningOptions Options for the find operation after bulk create
   * @returns Promise that resolves to an array of updated instances
   */
  public async bulkUpdate(
    records: readonly MakeNullishOptional<M['_creationAttributes']>[],
    options?: Sequelize.BulkCreateOptions<Sequelize.Attributes<M>> | undefined,
    returningOptions?: Sequelize.FindOptions<Sequelize.Attributes<M>>
  ): Promise<M[]> {
    // Get the current date and time
    const updatedAt = new Date();

    // Add the updatedAt field to each record
    records = records.map((record) => ({ ...record, updatedAt }));

    // Perform bulk create operation
    const updatedDocs = await this.model.bulkCreate(records, options);

    // If returning option is true, perform find operation to get updated instances
    if (options?.returning === true) {
      const result = await this.find(returningOptions);
      return result;
    }

    // Return the updated instances
    return updatedDocs;
  }

  /**
   * Find the maximum value of a field in the model's table.
   *
   * @param field - The field to find the maximum value of.
   * @param options - Optional parameters for the aggregation.
   * @returns The maximum value of the specified field.
   */
  public async max<T extends DataType | unknown>(
    field: keyof Sequelize.Attributes<M>,
    options?: AggregateOptions<T, Attributes<M>>
  ): Promise<T> {
    // Call the `max` method of the model with the specified field and options.
    return await this.model.max(field, options);
  }

  /**
   * Find the minimum value of a specified field in the model's table.
   *
   * @param field - The field for which to find the minimum value.
   * @param options - Additional options for the aggregate query.
   * @returns The minimum value of the specified field.
   */
  public async min<T extends DataType | unknown>(
    field: keyof Sequelize.Attributes<M>,
    options?: AggregateOptions<T, Attributes<M>>
  ): Promise<T> {
    // Execute an aggregate query to find the minimum value of the specified field
    return await this.model.min(field, options);
  }

  /**
   * Find the sum of a specified field in the model attributes.
   *
   * @param field - The field to calculate the sum of.
   * @param options - Additional options for the sum calculation.
   * @returns The sum of the specified field.
   */
  public async sum<T extends DataType | unknown>(
    field: keyof Sequelize.Attributes<M>,
    options?: AggregateOptions<T, Attributes<M>>
  ): Promise<number> {
    return await this.model.sum(field, options);
  }

  public generateUniqueValue = async (value: string, field: keyof Attributes<M>): Promise<string> => {
    const base = value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // remove accents
      .replace(/[^a-z0-9]+/g, '-') // non-alphanumerics to hyphens
      .replace(/(^-|-$)+/g, ''); // trim hyphens

    let unique = base;
    let index = 1;

    const whereClause = (val: string) => ({ [field]: val });

    while (await this.exists({ where: whereClause(unique) as WhereOptions<any> })) {
      unique = `${base}-${index}`;
      index++;
    }

    return unique;
  };
}
