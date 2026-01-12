import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  CreationAttributes,
} from 'sequelize';
import sequelize from '../utils/db.config';
import { LandingPage } from './LandingPage';

export class BannerCard extends Model<InferAttributes<BannerCard>, InferCreationAttributes<BannerCard>> {
  declare id: CreationOptional<string>;
  declare landingPageId: string;
  declare title: string;
  declare description: string;
  declare buttonLink: string;
  declare image: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare deletedAt: CreationOptional<Date>;
}

BannerCard.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    landingPageId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'LandingPages',
        key: 'id',
      },
    },
    title: DataTypes.TEXT,
    description: DataTypes.TEXT,
    buttonLink: DataTypes.TEXT,
    image: DataTypes.TEXT,
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    deletedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'BannerCards',
    modelName: 'BannerCard',
    timestamps: true,
    paranoid: true,
  }
);

export type BannerCardInput = CreationAttributes<BannerCard>;
export const readonlyAttributes = ['id', 'createdAt', 'updatedAt', 'deletedAt'];
export const BannerCardAttributes = Object.keys(BannerCard.getAttributes()).filter(
  (attr) => !readonlyAttributes.includes(attr)
);
