import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/db';

export interface CommentAttributes {
  id: string;
  analysisId: string;
  authorId: string | null;
  filename: string;
  line: number;
  content: string;
  isAi: boolean;
  parentId: string | null;
  resolved: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CommentCreationAttributes
  extends Optional<CommentAttributes, 'id' | 'authorId' | 'isAi' | 'parentId' | 'resolved'> {}

class Comment
  extends Model<CommentAttributes, CommentCreationAttributes>
  implements CommentAttributes
{
  public id!: string;
  public analysisId!: string;
  public authorId!: string | null;
  public filename!: string;
  public line!: number;
  public content!: string;
  public isAi!: boolean;
  public parentId!: string | null;
  public resolved!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Comment.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    analysisId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    authorId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    filename: {
      type: DataTypes.STRING(1024),
      allowNull: false,
    },
    line: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    isAi: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    parentId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    resolved: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'comments',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['analysis_id'] },
      { fields: ['analysis_id', 'filename'] },
      { fields: ['parent_id'] },
    ],
  }
);

export default Comment;
