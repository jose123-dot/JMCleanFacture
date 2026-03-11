import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUsuarioRepository } from '../../../domain/ports/usuario.repository.port';
import { Usuario } from '../../../domain/entities/usuario.entity';
import { UsuarioOrmEntity } from '../orm-entities/usuario.orm-entity';
import { UsuarioMapper } from '../mappers/usuario.mapper';

@Injectable()
export class UsuarioRepository implements IUsuarioRepository {
  constructor(
    @InjectRepository(UsuarioOrmEntity)
    private readonly repo: Repository<UsuarioOrmEntity>,
  ) {}

  async findAll(): Promise<Usuario[]> {
    const orms = await this.repo.find({ order: { username: 'ASC' } });
    return orms.map(UsuarioMapper.toDomain);
  }

  async findByUsername(username: string): Promise<Usuario | null> {
    const orm = await this.repo.findOneBy({ username });
    return orm ? UsuarioMapper.toDomain(orm) : null;
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    const orm = await this.repo.findOneBy({ email });
    return orm ? UsuarioMapper.toDomain(orm) : null;
  }

  async findById(id: number): Promise<Usuario | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? UsuarioMapper.toDomain(orm) : null;
  }

  async save(usuario: Usuario): Promise<Usuario> {
    const orm = UsuarioMapper.toOrm(usuario);
    const saved = await this.repo.save(orm);
    return UsuarioMapper.toDomain(saved);
  }

  async existsByUsername(username: string): Promise<boolean> {
    return this.repo.existsBy({ username });
  }
}
