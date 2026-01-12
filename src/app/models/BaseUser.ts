import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  CreationAttributes,
  ForeignKey,
} from 'sequelize';
import sequelize from '../utils/db.config';
import { Customer } from './Customer';
import { Ward } from './Ward';
import { Staff } from './Staff';

export class BaseUser extends Model<InferAttributes<BaseUser>, InferCreationAttributes<BaseUser>> {
  declare id: CreationOptional<string>;
  declare name: CreationOptional<string>;
  declare code: CreationOptional<string>;
  declare email: CreationOptional<string>;
  declare phoneNumber: CreationOptional<string>;
  declare address: CreationOptional<string>;
  declare avatarImage: CreationOptional<string>;
  declare isActive: CreationOptional<boolean>;
  declare description: CreationOptional<string>;
  declare wardId: ForeignKey<Ward['id']>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare deletedAt: CreationOptional<Date>;

  Customer?: Customer;
  Staff?: Staff;
}

BaseUser.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    code: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: false,
    },
    phoneNumber: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    avatarImage: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    wardId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'Wards',
        key: 'id',
      },
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'BaseUsers',
    modelName: 'BaseUser',
    timestamps: true,
    paranoid: true,
    charset: 'utf8',
    collate: 'utf8_unicode_ci',
  }
);

export type BaseUserInput = CreationAttributes<BaseUser>;
export const readonlyAttributes = ['id', 'createdAt', 'updatedAt', 'deletedAt'];
export const BaseUserAttributes = Object.keys(BaseUser.getAttributes()).filter(
  (attr) => !readonlyAttributes.includes(attr)
);
