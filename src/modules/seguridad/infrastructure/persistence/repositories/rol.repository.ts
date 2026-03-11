import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IRolRepository } from '../../../domain/ports/rol.repository.port';
import { Rol } from '../../../domain/entities/rol.entity';
import { Privilegio } from '../../../domain/entities/privilegio.entity';
import { RolOrmEntity } from '../orm-entities/rol.orm-entity';
import { PrivilegioOrmEntity } from '../orm-entities/privilegio.orm-entity';
import { RolMapper } from '../mappers/rol.mapper';

@Injectable()
export class RolRepository implements IRolRepository {
  constructor(
    @InjectRepository(RolOrmEntity)
    private readonly rolRepo: Repository<RolOrmEntity>,
    @InjectRepository(PrivilegioOrmEntity)
    private readonly privRepo: Repository<PrivilegioOrmEntity>,
  ) {}

  async findAll(): Promise<Rol[]> {
    const orms = await this.rolRepo.find({ relations: ['privilegios'] });
    return orms.map(RolMapper.toDomain);
  }

  async findById(id: number): Promise<Rol | null> {
    const orm = await this.rolRepo.findOne({
      where: { id },
      relations: ['privilegios'],
    });
    return orm ? RolMapper.toDomain(orm) : null;
  }

  async findByNombre(nombre: string): Promise<Rol | null> {
    const orm = await this.rolRepo.findOne({
      where: { nombreRol: nombre },
      relations: ['privilegios'],
    });
    return orm ? RolMapper.toDomain(orm) : null;
  }

  async findByUsuarioId(usuarioId: number): Promise<Rol | null> {
    const orm = await this.rolRepo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.privilegios', 'p')
      .innerJoin('usuarios', 'u', 'u.rol_id = r.id AND u.id = :userId', {
        userId: usuarioId,
      })
      .getOne();
    return orm ? RolMapper.toDomain(orm) : null;
  }

  async save(rol: Rol): Promise<Rol> {
    const orm = RolMapper.toOrm(rol);
    const saved = await this.rolRepo.save(orm);
    const withRelations = await this.rolRepo.findOne({
      where: { id: saved.id },
      relations: ['privilegios'],
    });
    return RolMapper.toDomain(withRelations!);
  }

  async update(id: number, data: Partial<{ nombreRol: string; descripcion: string | null }>): Promise<Rol> {
    await this.rolRepo.update(id, {
      ...(data.nombreRol !== undefined && { nombreRol: data.nombreRol }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion ?? undefined }),
    });
    const updated = await this.rolRepo.findOne({ where: { id }, relations: ['privilegios'] });
    return RolMapper.toDomain(updated!);
  }

  async delete(id: number): Promise<void> {
    await this.rolRepo.delete(id);
  }

  async addPrivilegio(rolId: number, privilegioId: number): Promise<void> {
    await this.rolRepo
      .createQueryBuilder()
      .relation(RolOrmEntity, 'privilegios')
      .of(rolId)
      .add(privilegioId);
  }

  async removePrivilegio(rolId: number, privilegioId: number): Promise<void> {
    await this.rolRepo
      .createQueryBuilder()
      .relation(RolOrmEntity, 'privilegios')
      .of(rolId)
      .remove(privilegioId);
  }

  async findAllPrivilegios(): Promise<Privilegio[]> {
    const orms = await this.privRepo.find({ order: { nombre: 'ASC' } });
    return orms.map(RolMapper.privilegioToDomain);
  }

  async findPrivilegioById(id: number): Promise<Privilegio | null> {
    const orm = await this.privRepo.findOneBy({ id });
    return orm ? RolMapper.privilegioToDomain(orm) : null;
  }

  async findPrivilegioByNombre(nombre: string): Promise<Privilegio | null> {
    const orm = await this.privRepo.findOneBy({ nombre });
    return orm ? RolMapper.privilegioToDomain(orm) : null;
  }

  async savePrivilegio(privilegio: Privilegio): Promise<Privilegio> {
    const orm = RolMapper.privilegioToOrm(privilegio);
    const saved = await this.privRepo.save(orm);
    return RolMapper.privilegioToDomain(saved);
  }

  async updatePrivilegio(id: number, data: Partial<{ codigo: string; nombre: string; descripcion: string | null }>): Promise<Privilegio> {
    await this.privRepo.update(id, {
      ...(data.codigo !== undefined && { codigo: data.codigo }),
      ...(data.nombre !== undefined && { nombre: data.nombre }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion ?? undefined }),
    });
    const updated = await this.privRepo.findOneBy({ id });
    return RolMapper.privilegioToDomain(updated!);
  }

  async deletePrivilegio(id: number): Promise<void> {
    await this.privRepo.delete(id);
  }
}
