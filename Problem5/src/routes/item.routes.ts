import { Router } from 'express';
import { ItemController } from '../controllers/ItemController.js';
import { ItemService } from '../services/ItemService.js';
import { AppDataSource } from '../database/connection.js';
import { Item } from '../entities/Item.entity.js';
import { validateRequest } from '../middleware/validation.middleware.js';
import { CreateItemDto } from '../dtos/CreateItemDto.js';
import { UpdateItemDto } from '../dtos/UpdateItemDto.js';

const router = Router();

// Initialize service
const itemRepository = AppDataSource.getRepository(Item);
const itemService = new ItemService(itemRepository);
const itemController = new ItemController(itemService);

// Routes
router.post('/', validateRequest(CreateItemDto), itemController.create);
router.get('/', itemController.findAll);
router.get('/:id', itemController.findOne);
router.put('/:id', validateRequest(UpdateItemDto), itemController.update);
router.delete('/:id', itemController.delete);

export default router;

