import { Request, Response } from 'express';
import { ItemService } from '../services/ItemService.js';
import { CreateItemDto } from '../dtos/CreateItemDto.js';
import { UpdateItemDto } from '../dtos/UpdateItemDto.js';
import { QueryParamsDto } from '../dtos/QueryParamsDto.js';

export class ItemController {
  constructor(private itemService: ItemService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const createDto: CreateItemDto = req.body;
      const item = await this.itemService.create(createDto);

      res.status(201).json({
        success: true,
        data: item,
        message: 'Item created successfully',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error creating item',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };

  findAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const queryParams: QueryParamsDto = req.query as QueryParamsDto;
      const result = await this.itemService.findAll(queryParams);

      res.status(200).json({
        success: true,
        data: result.items,
        meta: {
          total: result.total,
          limit: queryParams.limit ?? 10,
          offset: queryParams.offset ?? 0,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching items',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };

  findOne = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const item = await this.itemService.findOne(id);

      if (!item) {
        res.status(404).json({
          success: false,
          message: 'Item not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: item,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching item',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };

  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const updateDto: UpdateItemDto = req.body;

      const item = await this.itemService.update(id, updateDto);

      if (!item) {
        res.status(404).json({
          success: false,
          message: 'Item not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: item,
        message: 'Item updated successfully',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error updating item',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const deleted = await this.itemService.delete(id);

      if (!deleted) {
        res.status(404).json({
          success: false,
          message: 'Item not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Item deleted successfully',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting item',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };
}

