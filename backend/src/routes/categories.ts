import { Router, Request, Response } from 'express';
import type { IRouter } from 'express';
import { Course } from '../models/index.js';

const router: IRouter = Router();

// Note: Payment middleware is applied at the app level in index.ts
// No need for duplicate payment middleware here

// Predefined categories mapping
const CATEGORY_MAP: Record<string, string> = {
  'Development': 'Development',
  'Business': 'Business',
  'Finance': 'Finance & Accounting',
  'ITAndSoftware': 'IT & Software',
  'OfficeProductivity': 'Office Productivity',
  'PersonalDevelopment': 'Personal Development',
  'Design': 'Design',
  'Marketing': 'Marketing',
  'Lifestyle': 'Lifestyle',
  'PhotographyVideography': 'Photography & Video',
  'HealthFitness': 'Health & Fitness',
  'Music': 'Music',
  'TeachingAcademics': 'Teaching & Academics'
};

/**
 * GET /api/v2/categories
 * Get list of available categories with URL-friendly keys
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    // Get counts from database
    const categoryCounts = await Course.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const countMap = new Map(categoryCounts.map(c => [c._id, c.count]));

    // Build response with URL-friendly keys
    const categories = Object.entries(CATEGORY_MAP).map(([key, name]) => ({
      key,
      name,
      count: countMap.get(name) || 0,
      endpoint: `/api/v2/courses/category/${key}`
    })).filter(cat => cat.count > 0);

    res.json({
      categories,
      total: categories.reduce((sum, cat) => sum + cat.count, 0)
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch categories',
        status: 500
      }
    });
  }
});

/**
 * GET /api/v2/categories/distinct
 * Get distinct category names directly from MongoDB
 */
router.get('/distinct', async (_req: Request, res: Response) => {
  try {
    const categories = await Course.distinct('category');
    
    res.json({
      categories: categories.sort(),
      count: categories.length
    });
  } catch (error) {
    console.error('Error fetching distinct categories:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch distinct categories',
        status: 500
      }
    });
  }
});

/**
 * GET /api/v2/categories/stats
 * Get category statistics (count per category)
 */
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const stats = await Course.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { 
        $project: { 
          _id: 0,
          category: '$_id', 
          count: 1 
        } 
      }
    ]);

    const totalCourses = stats.reduce((sum, cat) => sum + cat.count, 0);

    res.json({
      stats,
      summary: {
        totalCategories: stats.length,
        totalCourses
      }
    });
  } catch (error) {
    console.error('Error fetching category stats:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch category stats',
        status: 500
      }
    });
  }
});

export default router;
