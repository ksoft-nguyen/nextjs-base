/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Attributes,
  FindOptions,
  Includeable,
  Model,
  Op,
  Order,
  WhereOptions,
  IncludeOptions as SqIncludeOptions,
} from 'sequelize';
import { CriteriaOptions, IncludeOptions, SearchParams } from '@/app/types/index';

class Criteria<M extends Model> {
  protected queryData: SearchParams & any;
  protected queryOptions: any = {};
  protected includeOptions: IncludeOptions;
  protected order: Order = [];
  protected where: WhereOptions<Attributes<M>> = [];
  protected include: Includeable[] = [];
  protected groupBy: string | null = null;
  protected distinct: boolean = false;
  protected additionalOptions;
  protected limit = 0;
  protected isPagination = false;
  protected FILTER_OPERATORS: {
    pattern: RegExp;
    originOperator: string;
    operator: 'ne' | 'in' | 'notIn' | 'gt' | 'gte' | 'lt' | 'lte';
  }[] = [
    {
      pattern: /!$/,
      originOperator: '!',
      operator: 'ne',
    },
    {
      pattern: /\[\]$/,
      originOperator: '[]',
      operator: 'in',
    },
    {
      pattern: /\[notin\]$/,
      originOperator: '[notin]',
      operator: 'notIn',
    },
    {
      pattern: /\[gt\]$/,
      originOperator: '[gt]',
      operator: 'gt',
    },
    {
      pattern: /\[gte\]$/,
      originOperator: '[gte]',
      operator: 'gte',
    },
    {
      pattern: /\[lt\]$/,
      originOperator: '[lt]',
      operator: 'lt',
    },
    {
      pattern: /\[lte\]$/,
      originOperator: '[lte]',
      operator: 'lte',
    },
  ];

  constructor(
    queryData: SearchParams & any,
    includeOptions: IncludeOptions | undefined,
    additionalOptions?: CriteriaOptions<M>,
    isPagination = false
  ) {
    this.queryOptions = [];
    this.order = [];
    this.include = [];
    this.queryData = queryData ?? {};
    this.includeOptions = includeOptions ?? {};
    this.additionalOptions = additionalOptions;
    this.isPagination = isPagination;
    this.parseQuery();
  }

  private mergeWhereOptions(whereOpts: WhereOptions & any, field: string, whereValue: any) {
    if (whereOpts[field]) {
      whereOpts[field] = {
        [Op.and]: [whereOpts[field], whereValue],
      };
    } else {
      whereOpts[field] = whereValue;
    }
  }

  // private async _generateInclude(include: Includeable, options: any) {}

  public async parseQuery() {
    const { orderBy, limit, include, groupBy, distinct, ...filterOptions } = this.queryData;
    this.limit = limit;
    this.distinct = distinct;
    this.groupBy = groupBy;
    let includeOpts: Includeable[] = [...Object.values(this.additionalOptions?.include ?? {})];
    // where options
    const whereOpts: WhereOptions & any = Object.assign({}, this.additionalOptions?.where);
    Object.keys(filterOptions).map((field: string) => {
      const filterValue = filterOptions[field];
      if (this.isLikeQuery(filterValue)) {
        whereOpts[field] = { [Op.like]: filterValue.replaceAll('*', '%') };
      } else {
        const filterType = this.isOperatorQuery(field);
        if (filterType) {
          let whereValue = filterValue;
          if (filterType.originOperator === '[]' || filterType.originOperator === '[notin]') {
            whereValue = [...JSON.parse(filterValue)];
          }
          if (filterType.originOperator === '!') {
            whereValue = filterValue === '[null]' ? null : filterValue;
          }
          this.mergeWhereOptions(whereOpts, field.replace(filterType.originOperator, ''), {
            [Op[filterType.operator]]: whereValue,
          });
          // whereOpts[field.replace(filterType.originOperator, '')] = {
          //   [Op[filterType.operator]]: whereValue,
          // };
        } else {
          if (filterValue === '[null]') {
            whereOpts[field] = { [Op.is]: null };
          } else if (filterValue === 'true') {
            whereOpts[field] = true;
          } else if (filterValue === 'false') {
            whereOpts[field] = false;
          } else {
            whereOpts[field] = filterValue;
          }
        }
      }
    });
    // include
    if (include) {
      if (include === 'all' || include === 'true') {
        includeOpts = [{ all: true }];
      } else {
        const includeArray = include.split('|');
        for (const includeItem of includeArray) {
          const includeKeyParts = includeItem.split('.');
          let newInclude: SqIncludeOptions | null = null;
          for (let includeIndex = includeKeyParts.length - 1; includeIndex >= 0; includeIndex--) {
            let includeKey = includeKeyParts[includeIndex];
            // the include from additionOptions is priority
            // skip if include name is already exists in addtionalOptions
            let isSkipInclude = false;
            const addtionIncludes = this.additionalOptions?.include;
            if (addtionIncludes) {
              isSkipInclude = !!Object.keys(addtionIncludes).find((key) => key === includeKey);
            }
            if (!isSkipInclude) {
              const includeKeyArr = includeKey.split(',');
              includeKey = includeKeyArr[0];
              let includeRequired = false;
              if (includeKeyArr.length === 2 && includeKeyArr[1] === 'required') {
                includeRequired = true;
              }
              const clonedIncludeOptions: SqIncludeOptions | null = newInclude
                ? { ...(newInclude as SqIncludeOptions) }
                : null;
              // use include in Model if exists
              if (this.includeOptions[includeKey]) {
                const includeResult = await this.includeOptions[includeKey](includeRequired);
                newInclude = {
                  ...includeResult,
                  ...(clonedIncludeOptions ? { include: [clonedIncludeOptions] } : {}),
                };
                // if (newInclude.length) {

                // } else {
                //   newInclude.push(includeResult);
                // }
                // (includeOpts as Includeable[]).push(includeResult);
              } else {
                newInclude = {
                  association: includeKey,
                  ...(clonedIncludeOptions ? { include: [clonedIncludeOptions] } : {}),
                };
                // if (includeKeyParts.length > 1) {
                //   (includeOpts as Includeable[]).push({
                //     association: includeKey,
                //     include: [{ association: includeKeyParts[1] }],
                //   });
                // } else {
                //   (includeOpts as Includeable[]).push(includeKey);
                // }
              }
            }
          }
          if (newInclude) {
            (includeOpts as Includeable[]).push(newInclude);
          }
        }
        //   let includeKey = includeKeyParts[0];
        //   // the include from additionOptions is priority
        //   // skip if include name is already exists in addtionalOptions
        //   let isSkipInclude = false;
        //   const addtionIncludes = this.additionalOptions?.include;
        //   if (addtionIncludes) {
        //     isSkipInclude = !!Object.keys(addtionIncludes).find(
        //       (key) => key === includeKey
        //     );
        //   }
        //   if (!isSkipInclude) {
        //     const includeKeyArr = includeKey.split(',');
        //     includeKey = includeKeyArr[0];
        //     let includeRequired = false;
        //     if (includeKeyArr.length === 2 && includeKeyArr[1] === 'required') {
        //       includeRequired = true;
        //     }
        //     // use include in Model if exists
        //     if (this.includeOptions[includeKey]) {
        //       const includeResult = await this.includeOptions[includeKey](
        //         includeRequired
        //       );
        //       (includeOpts as Includeable[]).push(includeResult);
        //     } else {
        //       if (includeKeyParts.length > 1) {
        //         (includeOpts as Includeable[]).push({
        //           association: includeKey,
        //           include: [{ association: includeKeyParts[1] }],
        //         });
        //       } else {
        //         (includeOpts as Includeable[]).push(includeKey);
        //       }
        //     }
        //   }
        // }
      }
    }
    // orderBy
    const orderOpts: any = this.additionalOptions?.order ?? [];
    if (orderBy) {
      const orderArray = orderBy.split('|');
      orderArray.forEach((orderField: string) => {
        const [field, direction = 'asc'] = orderField.split(',');
        const extractField = field.split('.');
        if (extractField.length == 2) {
          orderOpts.push([extractField[0], extractField[1], direction]);
        } else {
          orderOpts.push([field, direction]);
        }
      });
    }
    this.where = whereOpts;
    this.order = orderOpts;
    this.include = includeOpts;
  }

  getCriteria() {
    return {
      ...(this.where ? { where: this.where } : {}),
      ...(this.order ? { order: this.order } : {}),
      ...(this.limit ? { limit: Number(this.limit) } : {}),
      ...(this.include ? { include: this.include } : {}),
      ...(this.groupBy ? { group: this.groupBy } : {}),
      ...(this.distinct ? { distinct: this.distinct } : {}),
      ...(this.additionalOptions?.group ? { group: this.additionalOptions.group } : []),
    } as FindOptions<Attributes<M> & any>;
  }
  isLikeQuery(value: string) {
    return /^\*|.*\*$|^\*.*\*$/.test(value);
  }
  isOperatorQuery(value: string) {
    return this.FILTER_OPERATORS.find((filter) => filter.pattern.test(value));
  }
}

export default Criteria;
