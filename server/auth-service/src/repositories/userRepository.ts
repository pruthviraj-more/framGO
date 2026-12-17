import { User, type UserAttributes, type UserCreationAttributes } from '../models/User.js';

export interface IUserRepository {
  findByEmail(email: string): Promise<UserAttributes | null>;
  findById(id: string): Promise<UserAttributes | null>;
  create(data: UserCreationAttributes): Promise<UserAttributes>;
}

export class SequelizeUserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<UserAttributes | null> {
    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    return user ? user.get({ plain: true }) : null;
  }

  async findById(id: string): Promise<UserAttributes | null> {
    const user = await User.findByPk(id);
    return user ? user.get({ plain: true }) : null;
  }

  async create(data: UserCreationAttributes): Promise<UserAttributes> {
    const created = await User.create({
      ...data,
      email: data.email.toLowerCase(),
    });
    return created.get({ plain: true });
  }
}
