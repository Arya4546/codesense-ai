import { User, Organization } from '../../modules';
import { ApiError } from '../../utils';

export const updateProfile = async (userId: string, data: { name?: string; avatarUrl?: string }) => {
  const user = await User.findByPk(userId);
  
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Update only allowed fields
  if (data.name) user.name = data.name;
  if (data.avatarUrl) user.avatarUrl = data.avatarUrl;

  await user.save();
  
  const { password: _, ...userWithoutPassword } = user.toJSON();
  return userWithoutPassword;
};

export const getOrganizationMembers = async (organizationId: string) => {
  const members = await User.findAll({
    where: { organizationId },
    attributes: ['id', 'name', 'email', 'avatarUrl', 'role', 'createdAt'],
  });

  return members;
};

export const getOrganizationDetails = async (organizationId: string) => {
  const org = await Organization.findByPk(organizationId);
  return org;
};
