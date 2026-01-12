import {
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  CreationAttributes,
  ForeignKey,
} from 'sequelize';
import sequelize from '../utils/db.config';

export class Category extends Model<InferAttributes<Category>, InferCreationAttributes<Category>> {
  declare id: CreationOptional<string>;
  declare name: CreationOptional<string>;
  declare isActive: CreationOptional<boolean>;
  declare filePath?: CreationOptional<string>;
  declare order: CreationOptional<string>;
  declare level: CreationOptional<number>;
  declare code: CreationOptional<string>;
  declare description: CreationOptional<string>;
  declare categoryId: ForeignKey<Category['id']>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare deletedAt: CreationOptional<Date>;

  subCategoriesInfo?: {
    id?: string;
    name: string;
    isActive: boolean;
    filePath?: string;
    order: string;
    code: string;
    description: string;
  }[];

  children?: Category[];
  parent?: Category;
  productCount?: number;
  failedProductCount?: number;
}

export type CategoryInput = CreationAttributes<Category>;

Category.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    filePath: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    level: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    code: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    categoryId: {
      type: DataTypes.UUID,
      references: {
        model: 'Categories',
        key: 'id',
      },
      allowNull: true,
    },
    productCount: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.getDataValue('productCount');
      },
      set(value: number) {
        this.setDataValue('productCount', value);
      },
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'Categories',
    modelName: 'Category',
    timestamps: true,
    paranoid: true,
    charset: 'utf8',
    collate: 'utf8_unicode_ci',
  }
);

export const readonlyAttributes = ['id', 'createdAt', 'updatedAt', 'deletedAt'];
export const CategoryAttributes = Object.keys(Category.getAttributes()).filter(
  (attr) => !readonlyAttributes.includes(attr)
);
