<!-- Quiz Engine API -->

--> Features

- Role-Based Access Control: Separate privileges for `ADMIN` and `USER` roles.
- Quiz Management: Admins can seamlessly create, update, and delete quizzes and multiple-choice questions.
- Quiz Taking: Users can fetch available quizzes, start a session (without seeing the correct answers), and submit their answers to receive a graded score.
- Result Tracking: All quiz attempts, scores, and specific answer selections are saved for historical review.
- Time Limits: Admins can set time limits for quizzes. Submissions are rejected if they exceed the time limit (with a small network grace period).
- Swagger Documentation: Integrated OpenAPI documentation available at `/api`.

--> Tech Stack

- NestJS (TypeScript)
- Database: PostgreSQL (Supabase)
- ORM: Prisma
- Authentication: JWT & Passport.js
- Testing: Jest

--> Setup Instructions

<!--# Prerequisites-->
- Node.js (v20+)
- npm
- PostgreSQL database (Supabase Postgres URL)

--> 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

--> 2. Environment Variables
Create a `.env` file in the root directory and add the following variables:
```env
# Example .env configuration
DATABASE_URL="postgresql://user:password@host:port/database?pgbouncer=true"
DIRECT_URL="postgresql://user:password@host:port/database" # For Prisma migrations

JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="1d"
PORT=3000
```

--># 3. Database Setup
Sync the Prisma schema with your database to create the necessary tables:
```bash
npx prisma db push
# or
npx prisma migrate dev
```

--> Running the Application

```bash
# development
npm run start

# watch mode (recommended for development)
npm run start:dev

# production mode
npm run start:prod
```

--> API Documentation

Once the application is running, you can access the Swagger UI documentation at:
[http://localhost:3000/api]

--> Running Tests

```bash
# unit tests
npm run test

# test coverage
npm run test:cov
```

--> Potential Improvements & Extensions

Given more time, here are several enhancements I would add:
1. Caching Layer using Redis for caching frequently accessed data, such as available quizzes, to reduce database load.
2. Analytics: Add endpoints for admins to view global quiz statistics, average scores, and question difficulty metrics.
3. CI/CD Pipeline setup and Dockerization of the application.
