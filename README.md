# PixelMart – Backend

A powerful and secure REST API backend for **PixelMart**, a modern digital marketplace platform. Built with Node.js, Express.js, TypeScript, and MongoDB, this backend handles authentication, user management, product management, orders, payments, notifications, and AI-powered features.

## 🚀 Features

### Authentication & Authorization
- User registration and login.
- Google OAuth authentication.
- JWT-based access and refresh token authentication.
- Role-based access control.
- Secure password hashing with bcrypt.
- Protected API routes.

### User Management
- User profile management.
- Buyer, Seller, and Admin roles.
- Account information management.
- Secure user authorization.

### Product Management
- Create, update, and delete products.
- Product listing and details.
- Product categories and filtering.
- Product image upload using Cloudinary.
- Seller-specific product management.

### Order Management
- Create and manage orders.
- Order status tracking.
- Buyer order history.
- Seller order management.
- Order cancellation and validation.

### Payment Integration
- Stripe Checkout integration.
- Secure Stripe-hosted payment page.
- Stripe webhook handling.
- Payment verification through the backend.
- Payment history and transaction management.
- Payment status synchronization.

### Dashboard & Analytics
- Admin dashboard management.
- Seller dashboard data.
- Buyer dashboard data.
- Sales and order information.
- Payment records.

### Notifications
- User notifications.
- Order-related notifications.
- Payment success and failure notifications.
- Notification management.

### AI Integration
- Groq API integration.
- AI-powered features using configurable Groq models.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| TypeScript | Type-safe development |
| MongoDB | Database |
| Mongoose | MongoDB ODM |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Google Auth Library | Google authentication |
| Stripe | Payment processing |
| Cloudinary | Image storage |
| Multer | File upload handling |
| Groq API | AI integration |
| dotenv | Environment configuration |
| CORS | Cross-origin resource sharing |

## 📁 Project Structure

```text
pixelmart-server/
├── src/
│   ├── config/
│   ├── middlewares/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── notifications/
│   │   └── ...
│   ├── routes/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── tsconfig.json
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_BACKEND_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd pixelmart-server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and configure the following variables:

```env
# SERVER CONFIGURATION
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# DATABASE CONFIGURATION
DATABASE_URL=your_mongodb_connection_string

# GOOGLE OAUTH
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# JWT AUTHENTICATION
JWT_ACCESS_SECRET=your_access_secret
JWT_ACCESS_EXPIRES_IN=1d

JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=7d

# STRIPE PAYMENT
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# GROQ AI CONFIGURATION
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
```

**Important:** Never commit your actual `.env` file, API keys, database credentials, or secret keys to GitHub.

### 5. Start the Development Server

```bash
npm run dev
```

The backend server will run at:

```text
http://localhost:5000
```

Health Check:

```text
http://localhost:5000/api/health
```

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Compile TypeScript |
| `npm start` | Start production server |
| `npm test` | Test script placeholder (not configured yet) |

## 💳 Stripe Payment Integration

PixelMart uses Stripe Checkout for secure payment processing.

Payment workflow:

1. Buyer creates an order.
2. Backend validates the order and calculates the total amount.
3. Backend creates a Stripe Checkout Session.
4. Buyer is redirected to Stripe's hosted checkout page.
5. Stripe processes the payment.
6. Backend verifies the payment through Stripe.
7. Stripe webhook updates the payment and order status.
8. Buyer receives payment confirmation.

**Note:** Stripe Test Mode is used during development. Real payment processing requires properly configured live credentials.

## 🔐 Security

- JWT-based authentication.
- Password hashing with bcryptjs.
- Role-based authorization.
- Protected API endpoints.
- Environment-based secret management.
- Backend-side order and payment validation.
- Stripe webhook signature verification.

## 🌐 Frontend Integration

This backend is designed to work with the PixelMart frontend built using Next.js, React, and TypeScript.

Frontend repository: Add your frontend GitHub repository URL here.

## 👨‍💻 Author

**Abu Baten Mohammad Aynan**

- GitHub: https://github.com/aynan-codes
- LinkedIn: https://www.linkedin.com/in/abu-baten-aynan/

---

⭐ If you find this project interesting, feel free to explore the repository!