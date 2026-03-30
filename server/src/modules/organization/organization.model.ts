import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/db';

interface OrganizationAttributes {
    id: string;
    name: string;
    slug: string;
    plan: 'free' | 'pro' | 'enterprise';
    stripeCustomerId: string | null;
    maxRepos: number;
    createdAt?: Date;
    updatedAt?: Date;
}

interface OrganizationCreationAttributes extends Optional<OrganizationAttributes, 'id' | 'plan' | 'stripeCustomerId' | 'maxRepos' | 'createdAt' | 'updatedAt'> { }

class Organization extends Model<OrganizationAttributes, OrganizationCreationAttributes> implements OrganizationAttributes {
    public id!: string;
    public name!: string;
    public slug!: string;
    public plan!: 'free' | 'pro' | 'enterprise';
    public stripeCustomerId!: string | null;
    public maxRepos!: number;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Organization.init(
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
        slug: {
            type: DataTypes.TEXT,
            allowNull: false,
            unique: true,
        },
        plan: {
            type: DataTypes.ENUM('free', 'pro', 'enterprise'),
            allowNull: false,
            defaultValue: 'free',
        },
        stripeCustomerId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        maxRepos: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 3,
        },
    },
    {
        sequelize,
        tableName: 'organizations',
        timestamps: true,
        underscored: true,
        paranoid: true,
        indexes: [
      {
        unique: true,
        fields: ['slug'], 
      },
      {
        fields: ['name'], 
      },
      {
        fields: ['created_at'], 
      }
    ],
    }
)

export default Organization;