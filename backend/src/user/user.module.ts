import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { UserEntity } from './entities/user.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { RoleEntity } from './entities/role.entity';
import { PermissionEntity } from './entities/permission.entity';
import { RolePermissionEntity } from './entities/role-permission.entity';
import { UserPermissionEntity } from './entities/user-permisson.entity';
import { PermissionService } from './permissionService';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity,UserRoleEntity,RoleEntity,
    PermissionEntity,
    RolePermissionEntity,
    UserPermissionEntity,
  ])],
  controllers: [UserController],
  //当前模块使用的服务
  providers: [UserService,PermissionService],
  //导出的模块服务
  exports: [UserService],
})
export class UserModule {}
