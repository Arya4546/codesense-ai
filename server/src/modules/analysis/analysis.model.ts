import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/db';

// ─── Attributes ───
interface AnalysisAttributes {
  id: string;
  repositoryId: string;
  prNumber: number;
  prAction: string;
  senderLogin: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  fileCount: number;
  totalFunctions: number;
  totalLoops: number;
  maxComplexity: number;
  hasRecursion: boolean;
  duplicateBlockCount: number;
  results: object;       // Full FileAnalysis[] JSON
  aiSummary: object | null; // Aggregated AI review
  errorMessage: string | null;
  duration: number | null;  // ms
  createdAt?: Date;
  updatedAt?: Date;
}

interface AnalysisCreationAttributes
  extends Optional<AnalysisAttributes, 'id' | 'status' | 'fileCount' | 'totalFunctions' | 'totalLoops' | 'maxComplexity' | 'hasRecursion' | 'duplicateBlockCount' | 'results' | 'aiSummary' | 'errorMessage' | 'duration'> {}

class Analysis
  extends Model<AnalysisAttributes, AnalysisCreationAttributes>
  implements AnalysisAttributes
{
  public id!: string;
  public repositoryId!: string;
  public prNumber!: number;
  public prAction!: string;
  public senderLogin!: string;
  public status!: 'pending' | 'processing' | 'completed' | 'failed';
  public fileCount!: number;
  public totalFunctions!: number;
  public totalLoops!: number;
  public maxComplexity!: number;
  public hasRecursion!: boolean;
  public duplicateBlockCount!: number;
  public results!: object;
  public aiSummary!: object | null;
  public errorMessage!: string | null;
  public duration!: number | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Analysis.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    repositoryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    prNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    prAction: {
      type: DataTypes.STRING(32),
      allowNull: false,
    },
    senderLogin: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
    },
    fileCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalFunctions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalLoops: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    maxComplexity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    hasRecursion: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    duplicateBlockCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    results: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    aiSummary: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    errorMessage: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'analyses',
    timestamps: true,
    underscored: true,
    paranoid: true,
    indexes: [
      { fields: ['repository_id'] },
      { fields: ['pr_number'] },
      { fields: ['status'] },
      { fields: ['created_at'] },
      {
        fields: ['repository_id', 'pr_number'],
        name: 'idx_analyses_repo_pr',
      },
    ],
  }
);

export default Analysis;
