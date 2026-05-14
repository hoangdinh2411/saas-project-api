import { Module } from '@nestjs/common';
import { RouterModule } from '@nestjs/core';
import { CategoriesModule } from './categories/categories.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { AuthModule } from './auth/auth.module';
import { EmailModule } from './emailer/emailer.module';
import { UserModule } from './users/users.module';
import { JWTAuthStrategy } from './auth/strategy/jwt.strategy';

@Module({
  imports: [CategoriesModule, OrganizationsModule, AuthModule, UserModule],
  providers: [JWTAuthStrategy],
})
export class Modules {}
