import { DataTypes, Model, Optional } from "sequelize";
import sequelize from '../../config/db';

interface RepositoryAttributes {
  id: string;
  name: string;
  fullName: string;
  githubRepoId: string;
  cloneUrl: string | null;
  language: string | null;
  isPrivate: boolean;
  organizationId: string;
  addedById: string;
  isTracked: boolean;
  webhookId: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface RepositoryCreationAttributes
  extends Optional<RepositoryAttributes, 'id' | 'cloneUrl' | 'language' | 'isPrivate' | 'isTracked' | 'webhookId'> {}

  class Repository
  extends Model<RepositoryAttributes, RepositoryCreationAttributes>
  implements RepositoryAttributes
{
  public id!: string;
  public name!: string;
  public fullName!: string;
  public githubRepoId!: string;
  public cloneUrl!: string | null;
  public language!: string | null;
  public isPrivate!: boolean;
  public organizationId!: string;
  public addedById!: string;
  public isTracked!: boolean;
  public webhookId!: string | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Repository.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    name: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    fullName: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    githubRepoId: {
      type: DataTypes.TEXT,
      allowNull: false,
      unique: true,
    },
    cloneUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    language: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isPrivate: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    organizationId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    addedById: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    isTracked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    webhookId: {
      type: DataTypes.TEXT,
      allowNull: true,
    }
  },
  {
    sequelize,
    tableName: 'repositories',
    timestamps: true,
    underscored: true,
    paranoid: true,
    indexes: [
      {
        unique: true,
        fields: ['github_repo_id'],
      },
      {
        fields: ['organization_id'],
      },
      {
        fields: ['added_by_id'],
      },
      {
        fields: ['created_at'],
      },
    ],
  }
);

export default Repository;