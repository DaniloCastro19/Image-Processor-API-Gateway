# PixPro-back-end

API Gateway for Pix Pro App


# Set-Up

## Prerequisites
- NodeJs (20 or Higher).
- Docker Engine.


### Enviroment variables

The project depends on some enviroment variables. If you are running locally, create a `.env` file at the root for these variables and check the `.env.example` file to create the enviroment variable. 

### Install dependencies
```
npm install
```
### Run services

```
docker-compose up -d
```

## Run the project

```
npm run dev
```

## Run tests

```
npm run test
```

**with reloading:**

```
npm run test:watch
```

**with coverage:**

```
npm run coverage
```

## Compile and build

```
npm run build
```

---

### Prisma initialization

```
npm run db:up
npm run prisma:gen
npm run prisma:migrate
```
