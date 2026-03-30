import bcrypt from 'bcryptjs';
import User from '../user/user.model';
import Organization from '../organization/organization.model';
import { ApiError, withTransaction } from '../../utils';
import { generateToken } from '../../utils/jwt';

export const registerUser = async (data: any) => {
  const { name, email, password, organizationName } = data;

  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new ApiError(400, 'Email already in use');
  }

  // Use transaction to ensure both Org and User are created, or neither
  return withTransaction(async (transaction) => {
    // 1. Create personal organization (if provided) or use default name
    const orgName = organizationName || `${name}'s Organization`;
    const orgSlug = orgName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    // Check for org slug collision (basic logic)
    const existingOrg = await Organization.findOne({ where: { slug: orgSlug }, transaction });
    const finalSlug = existingOrg ? `${orgSlug}-${Date.now()}` : orgSlug;

    const organization = await Organization.create(
      {
        name: orgName,
        slug: finalSlug,
      },
      { transaction }
    );

    // 2. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Create user
    const user = await User.create(
      {
        name,
        email,
        password: hashedPassword,
        organizationId: organization.id,
        role: 'admin', // First user in their personal org is admin
      },
      { transaction }
    );

    // 4. Generate token
    const token = generateToken(user.id, user.role);

    // Exclude password from the response
    const { password: _, ...userWithoutPassword } = user.toJSON();

    return {
      user: userWithoutPassword,
      organization,
      token,
    };
  });
};

export const loginUser = async (data: any) => {
  const { email, password } = data;

  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user.id, user.role);

  const { password: _, ...userWithoutPassword } = user.toJSON();

  return {
    user: userWithoutPassword,
    token,
  };
};

export const githubLogin = async (githubUser: any, accessToken: string) => {
  const { id, login, email, avatar_url, name } = githubUser;
  const githubId = id.toString();

  // 1. Try to find user by githubId
  let user = await User.findOne({ where: { githubId } });

  if (user) {
    await user.update({ githubAccessToken: accessToken });
    const token = generateToken(user.id, user.role);
    const { password: _, ...userWithoutPassword } = user.toJSON();
    return { user: userWithoutPassword, token };
  }

  // 2. Try to find by email
  if (email) {
    user = await User.findOne({ where: { email } });
    if (user) {
      // Link GitHub to existing account
      await user.update({ githubId, avatarUrl: avatar_url, githubAccessToken: accessToken });
      const token = generateToken(user.id, user.role);
      const { password: _, ...userWithoutPassword } = user.toJSON();
      return { user: userWithoutPassword, token };
    }
  }

  // 3. Create new user + organization
  return withTransaction(async (transaction) => {
    const orgName = `${(name || login)}'s Organization`;
    const orgSlug = `${(name || login).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    
    const organization = await Organization.create({
      name: orgName,
      slug: orgSlug,
    }, { transaction });

    user = await User.create({
      name: name || login,
      email: email || `${login}@github.placeholder`, // GitHub sometimes doesn't provide email
      password: await bcrypt.hash(Math.random().toString(36), 10), // Random password for OAuth users
      githubId,
      githubAccessToken: accessToken,
      avatarUrl: avatar_url,
      organizationId: organization.id,
      role: 'admin',
    }, { transaction });

    const token = generateToken(user.id, user.role);
    const { password: _, ...userWithoutPassword } = user.toJSON();

    return {
      user: userWithoutPassword,
      token,
      isNewUser: true,
    };
  });
};
