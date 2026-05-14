import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, IsNull, QueryFailedError, Repository } from 'typeorm';
import { UserEntity } from '../entities/users.entity';
import { UpdateUserDto } from '../dto/update-user.dto';
import { BcryptService } from './bcrypt.service';
import { ROLES, VerifyCodeType } from '../../../common/enum/enums';
import { SignUpDto } from '../../auth/dtos/auth.dto';
import { generateCode } from '../../../helpers/code';
import { VerifyCodeDto } from '../../auth/dtos/verify-code.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    readonly bcryptService: BcryptService,
  ) {}

  async setEmailIsVerified(user: UserEntity) {
    user.verify_code = null;
    user.email_verified = true;
    await this.userRepo.save(user);
    return true;
  }
  async updatePassword(user: UserEntity) {
    user.verify_code = null;
    user.email_verified = true;
    await this.userRepo.save(user);
    return true;
  }
  async getUserByEmail(email: string): Promise<UserEntity> {
    const user = await this.userRepo.findOne({
      where: { email, deleted_at: IsNull() },
    });
    if (!user) {
      throw new ConflictException('Email is incorrect');
    }
    return user;
  }

  async hasSuperAdmin(): Promise<void> {
    const user = await this.userRepo.findOne({
      where: { role: ROLES.ADMIN },
    });
    if (user) {
      throw new ConflictException('Cannot have more than 1 admin account');
    }
  }
  async createRegularUser(
    data: SignUpDto,
    manager: EntityManager,
  ): Promise<{
    user: UserEntity;
    verify_code: number;
  }> {
    try {
      const hashedPassword = await this.bcryptService.hashData(data.password);
      const user = this.userRepo.create({
        ...data,
        role: ROLES.USER,
        password: hashedPassword,
      });

      // generate a random code with 6 number
      const verify_code = generateCode();
      const hashed_code = await this.bcryptService.hashData(
        verify_code.toString(),
      );
      // send code to email
      user.verify_code = hashed_code;
      const saved_data = await manager.save(user);
      return {
        user: saved_data,
        verify_code,
      };
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const err = error.driverError;
        if (err.code === '23505') {
          throw new ConflictException('Email already exist');
        }
      }
      throw error;
    }
  }
  async createSuperAdmin({ email, password }: SignUpDto): Promise<UserEntity> {
    await this.hasSuperAdmin();
    const hashedPassword = await this.bcryptService.hashData(password);
    const user = this.userRepo.create({
      email,
      password: hashedPassword,
      role: ROLES.ADMIN,
      email_verified: true,
    });

    return await this.userRepo.save(user);
  }

  async validateUser(email: string, password: string): Promise<UserEntity> {
    const user = await this.userRepo.findOne({
      where: { email, deleted_at: IsNull() },
      select: ['password', 'id', 'role', 'email_verified', 'email'],
    });
    if (!user) {
      throw new BadRequestException('Email is incorrect');
    }
    const is_valid = await this.bcryptService.compareData(
      password,
      user.password,
    );
    if (!is_valid) {
      throw new BadRequestException('Password not correct');
    }
    delete (user as Partial<UserEntity>).password;
    return user;
  }

  async verifyUser(user_id: number): Promise<UserEntity | null> {
    return this.userRepo
      .createQueryBuilder('user')
      .where('user.id = :user_id', { user_id })
      .andWhere('user.deleted_at IS NULL')
      .getOne();
  }

  async updateAccount(user: UserEntity, data: UpdateUserDto) {
    const profile = await this.userRepo.findOne({
      where: {
        id: user.id,
        email_verified: true,
        deleted_at: IsNull(),
      },
    });
    if (!profile) {
      throw new NotFoundException('Account not found');
    }

    const updated_user = await this.userRepo.save({
      ...profile,
      ...data,
    });

    // if (
    //   profile.avatar &&
    //   data.avatar &&
    //   profile.avatar?.public_id !== data.avatar.public_id
    // ) {
    //   await this.fileService.delete(profile.avatar.public_id);
    // }
    // if (data.avatar && data.avatar.public_id) {
    //   await this.fileService.markImageAsUsed([data.avatar.public_id]);
    // }

    return {
      id: updated_user.id,
      role: updated_user.role,
      email_verified: updated_user.email_verified,
      email: updated_user.email,
      ...data,
    };
  }

  async saveCode(email: string, code: number) {
    const user = await this.userRepo.findOne({
      where: {
        email,
        deleted_at: IsNull(),
      },
    });
    if (!user) {
      throw new NotFoundException('Email not found');
    }
    user.verify_code = await this.bcryptService.hashData(code.toString());
    return this.userRepo.save(user);
  }
  async getUser(user_id: number): Promise<UserEntity> {
    const user = await this.userRepo.findOne({
      where: { id: user_id },
      select: ['id', 'email', 'role'],
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  getProfile(user_id: number): Promise<UserEntity | null> {
    return this.userRepo
      .createQueryBuilder('u')
      .select([
        'u.id',
        'u.first_name',
        'u.last_name',
        'u.email',
        'u.role',
        'u.description',
        'u.youtube',
        'u.facebook',
        'u.linkedin',
        'u.instagram',
        'u.avatar',
      ])
      .where('u.id = :user_id AND u.deleted_at IS NULL', {
        user_id,
      })
      .getOne();
  }

  async updateRole(new_role: ROLES, user: UserEntity): Promise<void> {
    user.role = new_role;
    await this.userRepo.save(user);
  }

  async delete(user_id: number): Promise<void> {
    await this.userRepo.findOne({
      where: { id: user_id },
      relations: ['company'],
    });
  }

  async verifyCode({ email, code, type }: VerifyCodeDto) {
    const user = await this.getUserByEmail(email);
    if (type === VerifyCodeType.VERIFY_ACCOUNT && user.email_verified) {
      throw new ConflictException('Email is verified');
    }

    if (type === VerifyCodeType.FORGET_PASSWORD && !user.verify_code) {
      throw new ConflictException(
        'No verification code found. Please request a new one',
      );
    }
    const is_correct_code = await this.bcryptService.compareData(
      code.toString(),
      user.verify_code || '',
    );

    if (!is_correct_code) {
      throw new BadRequestException('Code is incorrect');
    }

    return user;
  }

  async updateNewPassword(user: UserEntity, new_pass: string) {
    const hashedPassword = await this.bcryptService.hashData(new_pass);
    user.password = hashedPassword;
    user.verify_code = null;
    return await this.userRepo.save(user);
  }
}
