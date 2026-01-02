import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || '3000',
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // MongoDB
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/x402-api-hub',
  
  // x402 Payment Configuration
  paymentRecipientAddress: process.env.PAYMENT_RECIPIENT_ADDRESS || '0x0000000000000000000000000000000000000000',
  paymentAmount: process.env.PAYMENT_AMOUNT || '0.02',
  
  // Network (CAIP-2 format)
  // Base Sepolia: eip155:84532
  // Base Mainnet: eip155:8453
  network: process.env.NETWORK || 'eip155:84532',
  
  // Facilitator URL
  facilitatorUrl: process.env.FACILITATOR_URL || 'https://x402.org/facilitator',
};

// Validate required configuration
export function validateConfig(): void {
  const required = [
    'PAYMENT_RECIPIENT_ADDRESS',
  ];
  
  const missing = required.filter(key => !process.env[key] || process.env[key] === '0x0000000000000000000000000000000000000000');
  
  if (missing.length > 0 && config.nodeEnv === 'production') {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  
  if (missing.length > 0) {
    console.warn(`⚠️  Warning: Missing environment variables: ${missing.join(', ')}`);
    console.warn('⚠️  Using default values for development. Set these for production.');
  }
}

validateConfig();
