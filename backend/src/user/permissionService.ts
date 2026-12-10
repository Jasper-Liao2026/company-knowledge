import {Injectable} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
import {PermissionEntity} from './entities/permission.entity';
import {RolePermissionEntity} from './entities/role-permission.entity';
import {UserPermissionEntity} from './entities/user-permisson.entity';
import {UserRoleEntity} from './entities/user-role.entity';
import {RoleEntity} from './entities/role.entity';
import {ADMIN_ROLES,ADMIN_OPERATION_PERMISSIONS} from '../../common/constants/permissions';

@Injectable()
export class PermissionService{
    constructor(
        @InjectRepository(UserPermissionEntity)
        private readonly userPermRepo: Repository<UserPermissionEntity>,
        @InjectRepository(UserRoleEntity)
        private readonly userRoleRepo: Repository<UserRoleEntity>,
    ){

    }

    async getUserPermissions(userId:string){
        //直接获取用户权限 user-permission 和 permission 表关联查询
        const direct = await this.userPermRepo
        .createQueryBuilder('up')
        .innerJoin(PermissionEntity,'p','p.id = up.permission_id')
        .andWhere('p.status =1')
        .andWhere('p.deleted = false')
        .select('p.permission_code','code')
        .getRawMany<{code:string}>();

        //基于角色权限 code
        const viaRole = await this.userRoleRepo
        .createQueryBuilder('ur')
        .innerJoin(RolePermissionEntity,'rp','rp.role_id = ur.role_id')
        .where('ur.user_id = :userId',{userId})
        .andWhere('rp.status =1')
        .andWhere('rp.deleted = false')
        //一个用户会有多个角色，不同角色可能会有重复权限，去重
        .select('DISTINCT p.permission_code','code')
        .getRawMany<{code:string}>();

        //去重
        const set = new Set<string>([  //...map取出value,然后...拆包装入数组，最后转为set
            ...direct.map(item=>item.code),
            ...viaRole.map(item=>item.code)
        ])


        //查询用户是否为管理员角色
        const roleCodes = await this.userRoleRepo
        .createQueryBuilder('ur')
        .innerJoin(RoleEntity,'r','r.id = ur.role_id')
        .where('ur.user_id = :userId',{userId})
        .andWhere('r.status = 1')
        .select('DISTINCT r.role_code','roleCode')
        .getRawMany<{roleCode:string}>()

        const isAdmin = roleCodes.some(r=>(ADMIN_ROLES as readonly string[]).includes(r.roleCode))
        
        if(isAdmin){
            for(const code of ADMIN_OPERATION_PERMISSIONS){
                set.add(code)
            }

        }
        return [...set]
    }

}
