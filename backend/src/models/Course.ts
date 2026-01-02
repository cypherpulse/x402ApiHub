import mongoose, { Schema, Model } from 'mongoose';

// Instructor interface
export interface IInstructor {
  name: string;
  url: string;
}

// Course interface
export interface ICourse {
  courseId: string;  // Renamed from 'id' to avoid conflict with Mongoose's built-in id
  id_name: string;
  title: string;
  description: string;
  image: string;
  category: string;
  subcategory: string;
  rating: number;
  num_subscribers: number;
  num_lectures: number;
  language: string;
  level: string;
  has_certificate: boolean;
  has_closed_captions: boolean;
  instructors: IInstructor[];
  skills: string[];
  target_audience: string[];
  badges: string[];
  content_length: string;
  last_updated: Date;
  headline: string;
  coupon: string;
  price: number;
  discount_percent: number;
  coupon_uses_remaining: number;
  max_coupon_uses: number;
}

// Category page interface
export interface ICategoryPage {
  page: number;
  category: string;
  courses: ICourse[];
}

// Instructor schema
const InstructorSchema = new Schema<IInstructor>({
  name: { type: String, required: true },
  url: { type: String, required: true }
});

// Course schema
const CourseSchema = new Schema<ICourse>({
  courseId: { type: String, required: true },  // Maps from 'id' in the data
  id_name: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  category: { type: String, required: true },
  subcategory: { type: String, required: true },
  rating: { type: Number, default: 0 },
  num_subscribers: { type: Number, default: 0 },
  num_lectures: { type: Number, default: 0 },
  language: { type: String, default: 'English' },
  level: { type: String, default: 'All Levels' },
  has_certificate: { type: Boolean, default: true },
  has_closed_captions: { type: Boolean, default: false },
  instructors: [InstructorSchema],
  skills: [{ type: String }],
  target_audience: [{ type: String }],
  badges: [{ type: String }],
  content_length: { type: String },
  last_updated: { type: Date, default: Date.now },
  headline: { type: String },
  coupon: { type: String, required: true },
  price: { type: Number, default: 0 },
  discount_percent: { type: Number, default: 100 },
  coupon_uses_remaining: { type: Number, default: 0 },
  max_coupon_uses: { type: Number, default: 1000 }
}, {
  timestamps: true
});

// Category page schema (for grouped responses)
const CategoryPageSchema = new Schema<ICategoryPage>({
  page: { type: Number, required: true },
  category: { type: String, required: true, index: true },
  courses: [CourseSchema]
}, {
  timestamps: true
});

// Create indexes
CourseSchema.index({ category: 1, rating: -1 });
CourseSchema.index({ courseId: 1 }, { unique: true });
CategoryPageSchema.index({ category: 1, page: 1 });

export const Course: Model<ICourse> = mongoose.model<ICourse>('Course', CourseSchema);
export const CategoryPage: Model<ICategoryPage> = mongoose.model<ICategoryPage>('CategoryPage', CategoryPageSchema);

export default Course;
