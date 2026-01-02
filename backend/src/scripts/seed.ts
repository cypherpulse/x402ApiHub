import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Course } from '../models/index.js';
import { config } from '../config/index.js';

dotenv.config();

// Sample Udemy courses with coupon codes
const sampleCourses = [
  {
    id: "5644182",
    id_name: "python-development-data-science-variables-and-data-types",
    title: "Python Development & Data Science: Variables and Data Types",
    description: "<p>Welcome to course: Python Development & Data Science: Variables and Data Types</p><p>its the module of program \"Professional Diploma in Python Development\"</p><p>Course provided by MTF Institute of Management, Technology and Finance</p>",
    image: "https://img-c.udemycdn.com/course/480x270/5644182_a2eb.jpg",
    category: "Development",
    subcategory: "Programming Languages",
    rating: 4.2,
    num_subscribers: 38911,
    num_lectures: 12,
    language: "English",
    level: "All Levels",
    has_certificate: true,
    has_closed_captions: true,
    instructors: [
      {
        name: "MTF Institute of Management, Technology and Finance",
        url: "https://www.udemy.com/user/mtfinstitute/"
      }
    ],
    skills: [
      "Python Development",
      "Variables and Data Types",
      "Numeric Data Types",
      "Boolean Data",
      "String as a data type"
    ],
    target_audience: [
      "Beginners who are new to programming",
      "Anyone interested in Python development"
    ],
    badges: [],
    content_length: "1.5 hours",
    last_updated: new Date("2024-09-25"),
    headline: "Python Development, Data Science: Variables and Data Types Course by MTF Institute",
    coupon: "DE1A8D3E737FCE57954A",
    price: 0.00774,
    discount_percent: 100,
    coupon_uses_remaining: 500,
    max_coupon_uses: 1000
  },
  {
    id: "5643550",
    id_name: "web3-token-gating-create-an-nft-gated-website-from-scratch",
    title: "WEB3 Token Gating. Create an NFT gated website from scratch",
    description: "<p>Welcome to course WEB3 Token Gating. Create an NFT gated website from scratch</p><p>Course provided by MTF Institute of Management, Technology and Finance</p>",
    image: "https://img-c.udemycdn.com/course/480x270/5643550_6142.jpg",
    category: "Development",
    subcategory: "Software Engineering",
    rating: 4.3,
    num_subscribers: 21967,
    num_lectures: 10,
    language: "English",
    level: "All Levels",
    has_certificate: true,
    has_closed_captions: true,
    instructors: [
      {
        name: "MTF Institute of Management, Technology and Finance",
        url: "https://www.udemy.com/user/mtfinstitute/"
      }
    ],
    skills: [
      "What is NFT Gating?",
      "NFT Contract Deployment",
      "Creating React Components",
      "Using QuickNode Quickalert"
    ],
    target_audience: [
      "Anyone who wants to build a career in Web3",
      "Blockchain developers"
    ],
    badges: [],
    content_length: "2 hours",
    last_updated: new Date("2024-09-25"),
    headline: "WEB3 Token Gating. Create an NFT gated website from scratch",
    coupon: "6D7C570F5F68C7E84C9B",
    price: 0.00774,
    discount_percent: 100,
    coupon_uses_remaining: 750,
    max_coupon_uses: 1000
  },
  {
    id: "4252474",
    id_name: "haskell-exercises-for-beginners",
    title: "Haskell Exercises for Beginners",
    description: "<p>Haskell is a standardized, general-purpose purely functional programming language. Programming is something you learn by doing, and this course is a collection of programming exercises for the Haskell language.</p>",
    image: "https://img-c.udemycdn.com/course/480x270/4252474_5da2_2.jpg",
    category: "Development",
    subcategory: "Programming Languages",
    rating: 4.5,
    num_subscribers: 13241,
    num_lectures: 34,
    language: "English",
    level: "Beginner",
    has_certificate: true,
    has_closed_captions: true,
    instructors: [
      {
        name: "Peter A",
        url: "https://www.udemy.com/user/peter-1943/"
      }
    ],
    skills: [
      "Basic I/O with Haskell",
      "Variables usage",
      "Functions",
      "Arrays"
    ],
    target_audience: [
      "Beginner Haskell developers"
    ],
    badges: [],
    content_length: "33 mins",
    last_updated: new Date("2021-08-20"),
    headline: "Practice Exercises for Haskell",
    coupon: "DESTINY",
    price: 0.00774,
    discount_percent: 100,
    coupon_uses_remaining: 200,
    max_coupon_uses: 1000
  },
  {
    id: "6464197",
    id_name: "mastering-deepscaler-build-deploy-ai-models-with-ollama",
    title: "Mastering DeepScaleR: Build & Deploy AI Models with Ollama",
    description: "<p>Mastering DeepScaler and Ollama is your gateway to building, fine-tuning, and deploying AI models locally without relying on expensive cloud APIs.</p>",
    image: "https://img-c.udemycdn.com/course/480x270/6464197_01e8_3.jpg",
    category: "Development",
    subcategory: "Data Science",
    rating: 4.2,
    num_subscribers: 5345,
    num_lectures: 6,
    language: "English",
    level: "Beginner",
    has_certificate: true,
    has_closed_captions: true,
    instructors: [
      {
        name: "Vivian Aranha",
        url: "https://www.udemy.com/user/vivianaranha/"
      }
    ],
    skills: [
      "Set up DeepScaler & Ollama",
      "Run AI models locally",
      "Build an AI-powered chatbot",
      "Fine-tuning with LoRA"
    ],
    target_audience: [
      "AI developers",
      "Software engineers",
      "Data scientists"
    ],
    badges: [],
    content_length: "2.5 hours",
    last_updated: new Date("2025-01-01"),
    headline: "Build & Deploy AI Models with Ollama",
    coupon: "AIMASTER2025",
    price: 0.00774,
    discount_percent: 100,
    coupon_uses_remaining: 800,
    max_coupon_uses: 1000
  },
  {
    id: "1234567",
    id_name: "complete-digital-marketing-course",
    title: "Complete Digital Marketing Course - 12 Courses in 1",
    description: "<p>Master Digital Marketing Strategy, Social Media Marketing, SEO, YouTube, Email, Facebook Marketing, Analytics & More!</p>",
    image: "https://img-c.udemycdn.com/course/480x270/1234567_abcd.jpg",
    category: "Marketing",
    subcategory: "Digital Marketing",
    rating: 4.6,
    num_subscribers: 125000,
    num_lectures: 200,
    language: "English",
    level: "All Levels",
    has_certificate: true,
    has_closed_captions: true,
    instructors: [
      {
        name: "Marketing Pro Academy",
        url: "https://www.udemy.com/user/marketing-pro/"
      }
    ],
    skills: [
      "SEO",
      "Social Media Marketing",
      "Facebook Ads",
      "Google Analytics",
      "Email Marketing"
    ],
    target_audience: [
      "Marketing professionals",
      "Business owners",
      "Entrepreneurs"
    ],
    badges: ["Bestseller"],
    content_length: "25 hours",
    last_updated: new Date("2024-12-15"),
    headline: "Master all major digital marketing channels",
    coupon: "MARKETING2025FREE",
    price: 0.00774,
    discount_percent: 100,
    coupon_uses_remaining: 300,
    max_coupon_uses: 1000
  },
  {
    id: "2345678",
    id_name: "complete-finance-accounting-course",
    title: "Complete Finance & Accounting Course for Beginners",
    description: "<p>Learn Finance & Accounting from scratch. Financial statements, ratios, budgeting and more!</p>",
    image: "https://img-c.udemycdn.com/course/480x270/2345678_efgh.jpg",
    category: "Finance & Accounting",
    subcategory: "Finance",
    rating: 4.4,
    num_subscribers: 85000,
    num_lectures: 150,
    language: "English",
    level: "Beginner",
    has_certificate: true,
    has_closed_captions: true,
    instructors: [
      {
        name: "Finance Academy",
        url: "https://www.udemy.com/user/finance-academy/"
      }
    ],
    skills: [
      "Financial Statements",
      "Financial Ratios",
      "Budgeting",
      "Corporate Finance"
    ],
    target_audience: [
      "Aspiring accountants",
      "Business students",
      "Entrepreneurs"
    ],
    badges: [],
    content_length: "18 hours",
    last_updated: new Date("2024-11-20"),
    headline: "Finance & Accounting fundamentals",
    coupon: "FINANCE2025",
    price: 0.00774,
    discount_percent: 100,
    coupon_uses_remaining: 450,
    max_coupon_uses: 1000
  },
  {
    id: "3456789",
    id_name: "ultimate-aws-certified-solutions-architect",
    title: "Ultimate AWS Certified Solutions Architect Associate 2025",
    description: "<p>Pass the AWS Solutions Architect Associate Certification. Full Practice Exam included!</p>",
    image: "https://img-c.udemycdn.com/course/480x270/3456789_ijkl.jpg",
    category: "IT & Software",
    subcategory: "Cloud Computing",
    rating: 4.7,
    num_subscribers: 200000,
    num_lectures: 300,
    language: "English",
    level: "Intermediate",
    has_certificate: true,
    has_closed_captions: true,
    instructors: [
      {
        name: "Cloud Guru",
        url: "https://www.udemy.com/user/cloud-guru/"
      }
    ],
    skills: [
      "AWS",
      "Cloud Architecture",
      "EC2",
      "S3",
      "VPC",
      "Lambda"
    ],
    target_audience: [
      "Cloud engineers",
      "DevOps professionals",
      "IT professionals"
    ],
    badges: ["Bestseller", "Hot & New"],
    content_length: "35 hours",
    last_updated: new Date("2025-01-01"),
    headline: "AWS Solutions Architect certification prep",
    coupon: "AWSFREE2025",
    price: 0.00774,
    discount_percent: 100,
    coupon_uses_remaining: 100,
    max_coupon_uses: 1000
  },
  {
    id: "4567890",
    id_name: "complete-photography-masterclass",
    title: "Complete Photography Masterclass: Learn Photography",
    description: "<p>The best online professional photography class: Learn how to take amazing photos for beginners & advanced photographers</p>",
    image: "https://img-c.udemycdn.com/course/480x270/4567890_mnop.jpg",
    category: "Photography & Video",
    subcategory: "Photography",
    rating: 4.5,
    num_subscribers: 95000,
    num_lectures: 180,
    language: "English",
    level: "All Levels",
    has_certificate: true,
    has_closed_captions: true,
    instructors: [
      {
        name: "Photo Masters",
        url: "https://www.udemy.com/user/photo-masters/"
      }
    ],
    skills: [
      "Camera Settings",
      "Composition",
      "Lighting",
      "Photo Editing",
      "Portrait Photography"
    ],
    target_audience: [
      "Aspiring photographers",
      "Hobbyists",
      "Content creators"
    ],
    badges: [],
    content_length: "22 hours",
    last_updated: new Date("2024-10-15"),
    headline: "Master photography from beginner to advanced",
    coupon: "PHOTOFREE",
    price: 0.00774,
    discount_percent: 100,
    coupon_uses_remaining: 600,
    max_coupon_uses: 1000
  }
];

async function seedDatabase(): Promise<void> {
  try {
    console.log('🌱 Starting database seed...');
    
    // Connect to MongoDB
    await mongoose.connect(config.mongodbUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Course.deleteMany({});
    console.log('🗑️  Cleared existing courses');

    // Insert sample courses
    const result = await Course.insertMany(sampleCourses);
    console.log(`✅ Inserted ${result.length} courses`);

    // Show categories
    const categories = await Course.distinct('category');
    console.log(`📁 Categories: ${categories.join(', ')}`);

    // Show counts per category
    const categoryCounts = await Course.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    console.log('\n📊 Course counts by category:');
    categoryCounts.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} courses`);
    });

    console.log('\n✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('📤 Disconnected from MongoDB');
  }
}

seedDatabase();
