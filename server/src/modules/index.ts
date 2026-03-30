import User from './user/user.model';
import Organization from './organization/organization.model';
import Repository from './repository/repository.model';
import Analysis from './analysis/analysis.model';
import Comment from './comment/comment.model';

// ==================== Associations ====================

// Organization ↔ User (1:M)
Organization.hasMany(User, { foreignKey: 'organizationId', as: 'members' });
User.belongsTo(Organization, { foreignKey: 'organizationId', as: 'organization' });

// Organization ↔ Repository (1:M)
Organization.hasMany(Repository, { foreignKey: 'organizationId', as: 'repositories' });
Repository.belongsTo(Organization, { foreignKey: 'organizationId', as: 'organization' });

// User ↔ Repository (1:M — who added the repo)
User.hasMany(Repository, { foreignKey: 'addedById', as: 'addedRepositories' });
Repository.belongsTo(User, { foreignKey: 'addedById', as: 'addedBy' });

// Repository ↔ Analysis (1:M)
Repository.hasMany(Analysis, { foreignKey: 'repositoryId', as: 'analyses' });
Analysis.belongsTo(Repository, { foreignKey: 'repositoryId', as: 'repository' });

// Analysis ↔ Comment (1:M)
Analysis.hasMany(Comment, { foreignKey: 'analysisId', as: 'comments' });
Comment.belongsTo(Analysis, { foreignKey: 'analysisId', as: 'analysis' });

// User ↔ Comment (1:M)
User.hasMany(Comment, { foreignKey: 'authorId', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'authorId', as: 'author' });

// Comment ↔ Comment (1:M — thread logic)
Comment.hasMany(Comment, { foreignKey: 'parentId', as: 'replies' });
Comment.belongsTo(Comment, { foreignKey: 'parentId', as: 'parent' });

// ==================== Export ====================

export { User, Organization, Repository, Analysis, Comment };
