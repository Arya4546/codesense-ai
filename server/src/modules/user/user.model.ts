import { DataTypes, Model, Optional } from "sequelize";
import sequelize from '../../config/db';

interface UserAttributes {
    id: string;
    name: string;
    email: string;
    password: string;
    githubId: string | null;
    githubAccessToken: string | null;
    avatarUrl: string | null;
    organizationId: string | null;
    role: 'owner' | 'admin' | 'member' | 'viewer';
    createdAt?: Date;
    updatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'githubId' | 'githubAccessToken' | 'avatarUrl' | 'organizationId' | 'role'> { }

class User extends Model<UserAttributes, UserCreationAttributes>implements UserAttributes {
    public id!: string;
    public name!: string;
    public email!: string;
    public password!: string;
    public githubId!: string | null;
    public githubAccessToken!: string | null;
    public avatarUrl!: string | null;
    public organizationId!: string | null;
    public role!: 'owner' | 'admin' | 'member' | 'viewer';

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

User.init( 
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
        email: {
            type: DataTypes.TEXT,
            allowNull: false,
            unique: true,
        },
        password: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        githubId: {
            type: DataTypes.TEXT,
            allowNull: true,
            unique: true,
        },
        githubAccessToken: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        avatarUrl: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        organizationId: {
            type: DataTypes.UUID,
            allowNull: true,
        },
        role: {
            type: DataTypes.ENUM('owner', 'admin', 'member', 'viewer'),
            allowNull: false,
            defaultValue: 'member',
        },
    },
    {
        sequelize,
        tableName: 'users',
        timestamps: true,
        underscored: true,
        paranoid: true,
        indexes: [
            {
                unique: true,
                fields: ['email'],
            },
            {
                unique: true,
                fields: ['github_id'],
            },
            {
                fields: ['organization_id'],
            },
            {
                fields: ['created_at'],
            }
        ],
    }
)
export default User;
