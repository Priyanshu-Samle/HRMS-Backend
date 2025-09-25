# HRMS Backend

Run locally:

1. Copy .env (create one) with at least:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hrms
JWT_SECRET=your_jwt_secret
CLIENT_ORIGIN=http://localhost:3000
```

2. Install deps:

```
npm install
```

3. Start dev:

```
npm run build
npm run start
```

4. Create Admin:

```
npm run create-admin
email = admin@example.com
password = Admin@1234
```
