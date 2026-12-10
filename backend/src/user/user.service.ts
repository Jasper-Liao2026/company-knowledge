import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
//引入Repository类
import { In, Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { RoleEntity } from './entities/role.entity';
import { compare } from 'bcryptjs';
import { PermissionService } from './permissionService';
import { AuthUser} from '../auth/auth-user.interface'


@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(UserRoleEntity)
    private readonly userRoleRepo: Repository<UserRoleEntity>,
    @InjectRepository(RoleEntity)
    private readonly roleRepo: Repository<RoleEntity>,

    private readonly permissionService: PermissionService,
  ){

  }
  //验证用户凭证
  async validateCredentials(username:string,password:string){
    const user = await this.findByUsername(username)
    console.log(user,'???')

    if (!user){
      throw new UnauthorizedException('用户名或密码错误')
    }
    //密码比对
    if (!user.password) {
      throw new UnauthorizedException('用户名或密码错误')
    }
    const ok = await compare(password, user.password)
    if (!ok){
      throw new UnauthorizedException('用户名或密码错误')
    }
    //获得用户角色编码
    const roles = await this.getRoleCodes(user.id.toString())
    //获得用户权限
    //权限守卫
    const permissions = await this.permissionService.getUserPermissions(user.id.toString())

    return this.toAuthUser(user,roles,permissions);
  }

  async toAuthUser(user:UserEntity,roles:string[],permissions:string[]): Promise<AuthUser> {
    return {
      userId:user.id.toString(),
      username:user.username,
      realName:user.realName,
      email:user.email,
      roles,
      permissions,
      teamIds:user.teamIds,
      teamNames:user.teamNames,
    };
  }

  async findByUsername(username:string):Promise<UserEntity | null>{
    return this.userRepo.findOne({
      where:{username,deleted:false}
    })
  }

  // 先查用户-角色关联表，再拿角色编码
  async getRoleCodes(userId: number | string): Promise<string[]> {
    const rows = await this.userRoleRepo.createQueryBuilder('ur')//复杂查询，手动拼sql
    .innerJoin(RoleEntity,'r','r.id = ur.role_id')//内连
    .where('ur.user_id = :userId',{userId})
    .andWhere('r.status = 1')
    .select('r.role_code','roleCode')
    .getRawMany<{roleCode:string}>()

    return rows.map((r) => r.roleCode)
  }

}
