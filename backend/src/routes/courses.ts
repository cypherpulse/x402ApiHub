import { Router, Request, Response } from 'express';
import type { IRouter } from 'express';
import { Course, ICourse } from '../models/index.js';

const router: IRouter = Router();

// Note: Payment middleware is applied at the app level in index.ts
// No need for duplicate payment middleware here

/**
 * GET /api/v2/courses
 * Get all courses with pagination
 * Query params:
 *   - page: Page number (default: 1)
 *   - limit: Items per page (default: 20)
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const courses = await Course.find()
      .sort({ rating: -1, num_subscribers: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Course.countDocuments();

    res.json({
      courses,
      _meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch courses',
        status: 500
      }
    });
  }
});

/**
 * GET /api/v2/courses/grouped
 * Get all courses grouped by category
 */
router.get('/grouped', async (_req: Request, res: Response) => {
  try {
    const courses = await Course.find()
      .sort({ category: 1, rating: -1 })
      .lean<ICourse[]>();

    // Group courses by category
    const categoryMap: Record<string, ICourse[]> = {};
    
    for (const course of courses) {
      if (!categoryMap[course.category]) {
        categoryMap[course.category] = [];
      }
      categoryMap[course.category].push(course);
    }
    
    // Convert to the expected response format
    const grouped: Record<string, Array<{
      _id: string;
      page: number;
      category: string;
      courses: ICourse[];
    }>> = {};

    Object.entries(categoryMap).forEach(([category, catCourses]) => {
      grouped[category] = [{
        _id: `category_${category.toLowerCase().replace(/\s+/g, '_')}_page_1`,
        page: 1,
        category,
        courses: catCourses
      }];
    });

    res.json(grouped);
  } catch (error) {
    console.error('Error fetching grouped courses:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch grouped courses',
        status: 500
      }
    });
  }
});

/**
 * GET /api/v2/courses/category/:category
 * Get courses by specific category
 * Params:
 *   - category: Category name (Development, Business, Finance, etc.)
 * Query params:
 *   - page: Page number (default: 1)
 *   - limit: Items per page (default: 20)
 */
router.get('/category/:category', async (req: Request, res: Response) => {
  try {
    const { category } = req.params;
    const { page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    // Map URL-friendly names to actual category names
    const categoryNameMap: Record<string, string> = {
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

    const actualCategory = categoryNameMap[category] || category;

    const courses = await Course.find({ category: actualCategory })
      .sort({ rating: -1, num_subscribers: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Course.countDocuments({ category: actualCategory });

    if (courses.length === 0) {
      return res.status(404).json({
        error: {
          message: `No courses found for category: ${actualCategory}`,
          status: 404
        }
      });
    }

    // Format response to match expected structure
    const response: Record<string, Array<{
      _id: string;
      page: number;
      category: string;
      courses: typeof courses;
    }>> = {};

    response[actualCategory] = [{
      _id: `category_${category.toLowerCase()}_page_${pageNum}`,
      page: pageNum,
      category: actualCategory,
      courses
    }];

    res.json({
      ...response,
      _meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Error fetching courses by category:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch courses by category',
        status: 500
      }
    });
  }
});

/**
 * GET /api/v2/courses/search
 * Search courses by title, description, or skills
 * Query params:
 *   - q: Search query
 *   - page: Page number (default: 1)
 *   - limit: Items per page (default: 20)
 */
router.get('/search', async (req: Request, res: Response) => {
  try {
    const { q, page = '1', limit = '20' } = req.query;
    
    if (!q) {
      return res.status(400).json({
        error: {
          message: 'Search query (q) is required',
          status: 400
        }
      });
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const searchRegex = new RegExp(q as string, 'i');

    const courses = await Course.find({
      $or: [
        { title: searchRegex },
        { description: searchRegex },
        { skills: searchRegex },
        { headline: searchRegex }
      ]
    })
      .sort({ rating: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Course.countDocuments({
      $or: [
        { title: searchRegex },
        { description: searchRegex },
        { skills: searchRegex },
        { headline: searchRegex }
      ]
    });

    res.json({
      results: courses,
      _meta: {
        query: q,
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Error searching courses:', error);
    res.status(500).json({
      error: {
        message: 'Failed to search courses',
        status: 500
      }
    });
  }
});

/**
 * GET /api/v2/courses/:id
 * Get a specific course by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const course = await Course.findOne({ id }).lean();
    
    if (!course) {
      return res.status(404).json({
        error: {
          message: 'Course not found',
          status: 404
        }
      });
    }

    res.json(course);
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch course',
        status: 500
      }
    });
  }
});

export default router;
