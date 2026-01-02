# x402 API Hub - Udemy Coupon Service

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![x402 Protocol](https://img.shields.io/badge/x402-Protocol-orange)](https://x402.gitbook.io/x402)

A cutting-edge paid API service built with the **x402 protocol** using Express.js, TypeScript, and MongoDB. This service charges **$0.02 USDC** per request to access Udemy course coupon codes and details, revolutionizing API monetization through blockchain micropayments.

## 📋 Table of Contents

- [🚀 Features](#-features)
- [📋 Prerequisites](#-prerequisites)
- [🛠️ Installation](#️-installation)
- [📚 API Endpoints](#-api-endpoints)
- [🔐 x402 Payment Flow](#-x402-payment-flow)
- [📖 Example Response](#-example-response)
- [🧪 Testing](#-testing)
- [🌐 Network Configuration](#-network-configuration)
- [📁 Project Structure](#-project-structure)
- [🚀 Deployment](#-deployment)
- [🤝 Contributing](#-contributing)
- [🔒 Security](#-security)
- [📄 License](#-license)
- [🙋 FAQ](#-faq)
- [📞 Support](#-support)
- [🔗 Resources](#-resources)
- [📝 Changelog](#-changelog)

## 🚀 Features

- **🔄 x402 Protocol Integration**: Seamless pay-per-use API with Coinbase as facilitator
- **⛓️ Base Sepolia Network**: Secure testnet payments for development
- **🗄️ MongoDB Storage**: Robust persistent course and coupon data
- **🔷 TypeScript**: Comprehensive type safety and developer experience
- **⚡ Express.js**: High-performance and minimal web framework
- **🔒 Secure Payments**: Cryptographic verification of micropayments
- **📊 Real-time Data**: Up-to-date Udemy course information with coupons
- **🔍 Advanced Search**: Filter and search courses by category and keywords

## 📋 Prerequisites

- **Node.js** 18.0.0 or higher
- **MongoDB** (local installation or cloud service like MongoDB Atlas)
- **Crypto Wallet**: EVM-compatible wallet for receiving payments
- **Base Sepolia Testnet Tokens**: For testing payments (obtain from [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-sepolia-faucet))
- **pnpm** (recommended package manager)

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd backend
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/x402-api-hub

# x402 Payment Configuration
# Your wallet address to receive payments (Base network)
PAYMENT_RECIPIENT_ADDRESS=0xYourWalletAddressHere

# Payment amount in USDC
PAYMENT_AMOUNT=0.02

# Network (CAIP-2 format)
# Base Sepolia (testnet): eip155:84532
# Base Mainnet: eip155:8453
NETWORK=eip155:84532

# Facilitator URL
# Testnet: https://x402.org/facilitator
# Mainnet: https://api.cdp.coinbase.com/platform/v2/x402
FACILITATOR_URL=https://x402.org/facilitator
```

### 4. Seed the Database

```bash
pnpm run seed
```

### 5. Start the Server

```bash
# Development mode with hot reload
pnpm run dev

# Production build
pnpm run build
pnpm start
```

The server will start on `http://localhost:3000` (or your configured PORT).

## 📚 API Endpoints

### Free Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check endpoint |
| `GET` | `/api/v2` | API information and version |

### Paid Endpoints ($0.02 USDC per request)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v2/courses` | Retrieve all courses with coupon codes |
| `GET` | `/api/v2/courses?category={category}` | Filter courses by category |
| `GET` | `/api/v2/courses/:id` | Get detailed information for a specific course |
| `GET` | `/api/v2/courses/categories` | List all available course categories |
| `GET` | `/api/v2/courses/search?q={query}` | Search courses by title or keywords |

## 🔐 x402 Payment Flow

The x402 protocol enables seamless micropayments for API access:

1. **Initial Request**:
   ```bash
   curl http://localhost:3000/api/v2/courses
   ```
   Returns: `402 Payment Required` with payment instructions in headers

2. **Payment Details**:
   The response includes a `PAYMENT-REQUIRED` header containing:
   - Network: `eip155:84532` (Base Sepolia)
   - Price: `$0.02` USDC
   - Recipient Address: Your configured wallet

3. **Authenticated Request**:
   Include `PAYMENT-SIGNATURE` header with cryptographically signed payment payload

4. **Access Granted**:
   Returns full course data with active coupon codes

## 📖 Example Response

```json
{
  "Development": [
    {
      "_id": "67d5ba2e6d57ecc4abb3defb",
      "page": 1,
      "category": "Development",
      "courses": [
        {
          "id": "5644182",
          "title": "Python Development & Data Science",
          "coupon": "DE1A8D3E737FCE57954A",
          "discount_percent": 100,
          "rating": 4.2,
          "num_subscribers": 38911,
          "url": "https://www.udemy.com/course/python-development-data-science/",
          "instructor": "John Doe",
          "duration": "12 hours",
          "language": "English"
        }
      ]
    }
  ],
  "_meta": {
    "page": 1,
    "limit": 20,
    "total": 8,
    "totalPages": 1
  }
}
```

## 🧪 Testing

### Using x402 Client SDK

Install the x402 client libraries:

```bash
pnpm install @x402/axios @x402/evm
```

Example client implementation:

```typescript
import { x402Client, wrapAxiosWithPayment } from '@x402/axios';
import { registerExactEvmScheme } from '@x402/evm/exact/client';
import { privateKeyToAccount } from 'viem/accounts';
import axios from 'axios';

const signer = privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`);

const client = new x402Client();
registerExactEvmScheme(client, { signer });

const api = wrapAxiosWithPayment(
  axios.create({ baseURL: 'http://localhost:3000' }),
  client
);

// Automatic payment handling
const response = await api.get('/api/v2/courses');
console.log(response.data);
```

### Using app.http File

Test the API endpoints using the provided `app.http` file in your editor with REST Client extension.

## 🌐 Network Configuration

### Testnet (Base Sepolia)
- **Network ID**: `eip155:84532`
- **Facilitator URL**: `https://x402.org/facilitator`
- **Faucet**: [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-sepolia-faucet)

### Mainnet (Base)
- **Network ID**: `eip155:8453`
- **Facilitator URL**: `https://api.cdp.coinbase.com/platform/v2/x402`
- **Requirements**: CDP API keys and mainnet USDC

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── index.ts          # Configuration management
│   ├── models/
│   │   ├── Course.ts         # MongoDB course schema
│   │   └── index.ts          # Model exports
│   ├── routes/
│   │   ├── categories.ts     # Category routes
│   │   ├── courses.ts        # Course API routes
│   │   └── index.ts          # Route aggregation
│   ├── scripts/
│   │   └── seed.ts           # Database seeding script
│   └── index.ts              # Application entry point
├── app.http                  # HTTP test requests
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── .env.example
└── README.md
```

## 🚀 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Update `PAYMENT_RECIPIENT_ADDRESS` to production wallet
- [ ] Switch `NETWORK` to `eip155:8453` (Base mainnet)
- [ ] Update `FACILITATOR_URL` to CDP production endpoint
- [ ] Configure production MongoDB instance
- [ ] Enable HTTPS with SSL certificate
- [ ] Set up monitoring and logging
- [ ] Configure rate limiting and security headers

### Docker Deployment (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Setup

```bash
pnpm install
pnpm run dev
```

## 🔒 Security

For security concerns, please email [security@example.com](mailto:security@example.com) instead of creating public issues.

See our [Security Policy](SECURITY.md) for more information.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋 FAQ

**Q: How do I get testnet USDC?**  
A: Use the [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-sepolia-faucet) to obtain test tokens.

**Q: Can I use this in production?**  
A: Yes, but ensure you switch to Base mainnet and obtain proper CDP API credentials.

**Q: What happens if payment fails?**  
A: The API will return a 402 Payment Required status with retry instructions.

**Q: How often is course data updated?**  
A: Course data is refreshed regularly to ensure coupon validity.

## 📞 Support

- **Documentation**: [x402 Protocol Docs](https://x402.gitbook.io/x402)
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-repo/discussions)

## 🔗 Resources

- [x402 Protocol Documentation](https://x402.gitbook.io/x402)
- [Coinbase Developer Platform](https://docs.cdp.coinbase.com)
- [Base Network Documentation](https://base.org)
- [x402 GitHub Repository](https://github.com/coinbase/x402)
- [Udemy Affiliate Program](https://www.udemy.com/instructor/affiliate/)
- [MongoDB Documentation](https://docs.mongodb.com)

## 📝 Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history and updates.
