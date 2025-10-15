import { Repository } from 'typeorm';
import { Item } from '../entities/Item.entity.js';
import { CreateItemDto } from '../dtos/CreateItemDto.js';
import { UpdateItemDto } from '../dtos/UpdateItemDto.js';
import { QueryParamsDto } from '../dtos/QueryParamsDto.js';

export class ItemService {
  constructor(private itemRepository: Repository<Item>) {}

  async create(data: CreateItemDto): Promise<Item> {
    const item = this.itemRepository.create({
      name: data.name,
      description: data.description,
      price: data.price,
      quantity: data.quantity ?? 0,
      isActive: data.isActive ?? true,
    });

    return await this.itemRepository.save(item);
  }

  async findAll(queryParams: QueryParamsDto): Promise<{ items: Item[]; total: number }> {
    const queryBuilder = this.itemRepository.createQueryBuilder('item');

    // Apply filters
    if (queryParams.name) {
      queryBuilder.where('item.name LIKE :name', { name: `%${queryParams.name}%` });
    }

    if (queryParams.isActive !== undefined) {
      const isActive = queryParams.isActive === 'true';
      queryBuilder.andWhere('item.isActive = :isActive', { isActive });
    }

    // Apply pagination
    const limit = queryParams.limit ?? 10;
    const offset = queryParams.offset ?? 0;

    queryBuilder.skip(offset).take(limit);
    queryBuilder.orderBy('item.createdAt', 'DESC');

    const [items, total] = await queryBuilder.getManyAndCount();

    return { items, total };
  }

  async findOne(id: string): Promise<Item | null> {
    return await this.itemRepository.findOne({ where: { id } });
  }

  async update(id: string, data: UpdateItemDto): Promise<Item | null> {
    const item = await this.findOne(id);
    if (!item) {
      return null;
    }

    Object.assign(item, data);
    return await this.itemRepository.save(item);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.itemRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}

