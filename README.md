# PixPro-back-end

API Gateway for Pix Pro App


# Set-Up

## Prerequisites
- NodeJs (20 or Higher).
- Docker Engine.
- WSL (If you are using Windows).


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

### Prisma initialization


1. Start the database container

    `npm run db:up`

2. Pull the current structure from the database

    `npm run prisma:pull`

3. Generate the Prisma client

    `npm run prisma:gen`

**Open Prisma Studio to explore data**

*If you need to view the database, you can use Prisma Studio in your browser.*

`npm run prisma:studio`

### Generate certificates

On a **bash** terminal o **WSL** if you are using Windows:

`./scripts/generate-cert-and-key.sh`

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

