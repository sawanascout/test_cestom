import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Repository } from 'typeorm';
import { User } from '../modules/users/user.entity';
import { UserRole } from '../common/enums/user-role.enum';
import * as bcrypt from 'bcrypt';

async function seed() {
  const app = await NestFactory.create(AppModule);
  const userRepository = app.get('UserRepository') as Repository<User>;

  // Check if users already exist
  const userCount = await userRepository.count();
  if (userCount > 0) {
    console.log('Database already seeded. Skipping...');
    await app.close();
    return;
  }

  // Create seed users
  const users = [
    {
      email: 'admin@example.com',
      password: await bcrypt.hash('admin123', 10),
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
    },
    {
      email: 'manager@example.com',
      password: await bcrypt.hash('manager123', 10),
      firstName: 'Manager',
      lastName: 'User',
      role: UserRole.MANAGER,
    },
    {
      email: 'user@example.com',
      password: await bcrypt.hash('user123', 10),
      firstName: 'Regular',
      lastName: 'User',
      role: UserRole.USER,
    },
  ];

  try {
    for (const user of users) {
      const newUser = userRepository.create(user);
      await userRepository.save(newUser);
      console.log(`Created user: ${user.email}`);
    }
    console.log('Seed completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    await app.close();
  }
}

seed();
