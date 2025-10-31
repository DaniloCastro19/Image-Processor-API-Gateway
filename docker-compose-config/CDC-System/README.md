# CQRS Event-Driven Architecture with CDC

This project implements a CQRS (Command Query Responsibility Segregation) pattern using Change Data Capture (CDC) to synchronize data from MySQL to MongoDB through Redpanda (Kafka-compatible) streaming.

## Architecture Overview

The system captures changes from MySQL (write model) using Debezium, and writes to MongoDB (read model), then uses the mongo-sync-service to populate embedded documents or data and propagate information.

![alt text](<CDC_SD5.drawio (1).png>)


## Data Flow

```
MySQL (Normalized Write Model)
    ↓ (binlog CDC)
Debezium → Creates topic per table
    ↓ (raw change events)
Kafka Topics (Redpanda)
    ↓ (consume)
MongoDB Sink Connectors
    ↓ (writes)
MongoDB Collections (Denormalized Read Model)
    ↓ (optional sync)
Mongo Sync Service → Populates embedded data and Propagates data between collections
```

### How the CDC Pipeline Works

1. **Debezium captures changes**: Each table in MySQL gets its own Kafka topic (e.g., `pixpro.pixpro_db.users`, `pixpro.pixpro_db.jobs`)

3. **MongoDB Sink Connectors**: Each connector reads from a specific a debezium topic and inserts documents into MongoDB collections

4. **Mongo Sync Service** (optional): NOT part of CDC pipeline. Popoulates collections (join data) and Propagates data between existing MongoDB collections when CDC doesn't automatically update them (Syncronize data).

## Configuration Flow Example
### Step 1: on the connectors/debezium you have to define the tables that will generate topics

```json

    "table.include.list": "pixpro_db.users,pixpro_db.categories,pixpro_db.batches,pixpro_db.image_requests",

```
full document:

```json
{
  "name": "pixpro-mysql-source",
  "config": {
    "connector.class": "io.debezium.connector.mysql.MySqlConnector",
    "tasks.max": "1",
    
    "database.hostname": "mysql",
    "database.port": "3306",
    "database.user": "debezium",
    "database.password": "debezium",
    "database.server.id": "184054",
    "topic.prefix": "pixpro",
    
    "database.include.list": "pixpro_db",
    "table.include.list": "pixpro_db.users,pixpro_db.categories,pixpro_db.batches,pixpro_db.image_requests",
    
    "snapshot.mode": "initial",
    "snapshot.locking.mode": "minimal",
    
    "schema.history.internal.kafka.topic": "pixpro.schema.history",
    "schema.history.internal.kafka.bootstrap.servers": "redpanda:9092",
    
    "include.schema.changes": "false",
    
    "key.converter": "org.apache.kafka.connect.json.JsonConverter",
    "key.converter.schemas.enable": "false",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false",
    
    "time.precision.mode": "connect",
    "decimal.handling.mode": "double",
    
    "provide.transaction.metadata": "false",
    "tombstones.on.delete": "true",

    
    "transforms": "unwrap",
    "transforms.unwrap.type": "io.debezium.transforms.ExtractNewRecordState",
    "transforms.unwrap.drop.tombstones": "false",
    "transforms.unwrap.delete.handling.mode": "rewrite"
  
  }
}
```

### Step 2: MongoDB Sink Connector Reads and Inserts

Create connectors that read from debezium topics:

```json
{
  "name": "mongo-sink-users",
  "config": {
    "connector.class": "com.mongodb.kafka.connect.MongoSinkConnector",
    "topics": "pixpro.pixpro_db.users",
    "connection.uri": "mongodb://mongo:27017",
    "database": "pixpro_readmodel",
    "collection": "users",
    
    "key.converter": "org.apache.kafka.connect.json.JsonConverter",
    "key.converter.schemas.enable": "false",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false",
    
    "document.id.strategy": "com.mongodb.kafka.connect.sink.processor.id.strategy.PartialValueStrategy",
    "document.id.strategy.partial.value.projection.list": "id",
    "document.id.strategy.partial.value.projection.type": "AllowList",

    "writemodel.strategy": "com.mongodb.kafka.connect.sink.writemodel.strategy.ReplaceOneDefaultStrategy"
  }
}
```
### Step 3: (Recommended) Mongo Sync Service for Collection Population (joins)

The advantage of working with Mongodb is being capable to have data denormalized (i.e the user data on the categories collection)

```javascript
    syncManager.populate({
        collection: 'categories',              // Collection to enrich
        localField: 'user_id',           // Field with the reference
        from: 'users',                   // Collection to lookup from
        foreignField: '_id',              // Match users.id
        as: 'user',                      // New field name
        removeLocalField: true,          // Remove user_id after populating
        fields: {                        // Fields to include from users
            '_id': '_id',
            'username': 'username',
            'email': 'email'
        }
    });


```

### Step 4: (Recommended) Mongo Sync Service for Collection Synchronization

If CDC doesn't automatically update nested fields (e.g., when user data in jobs collection needs updating), configure sync rules:

```javascript
syncManager.propagate({
        source: {
            collection: 'users',
            matchField: '_id',            // Match by users.id
            fields: {                    // Fields to propagate
                '_id': '_id',
                'username': 'username',
                'email': 'email'
            }
        },
        target: {
            collection: 'categories',
            matchField: 'user._id',       // Match jobs where user.id = users.id
            embedPath: 'user'            // Update only the 'user' object
        }
    });
```

---

## Project Structure

### `CQRS-Compose/`
Main orchestration directory containing Docker Compose and all configurations.

**Key files:**
- `docker-compose.yml` - Defines all services and their relationships
- `README.md` - This documentation

---

#### `CQRS-Compose/connectors/`
Kafka Connect connector configurations for CDC pipeline.

**Files:**
- `debezium-mysql-source.json` - Captures changes from MySQL tables
- `01-mongo-sink-users.json` - Writes users table data to MongoDB
- `02-mongo-sink-categories.json` - Writes categories table data to MongoDB

**Key Configuration Elements:**

**Debezium Source Connector:**
- Captures binlog changes from MySQL
- Creates one topic per table automatically
- Topic naming: `{server.name}.{database}.{table}`

**MongoDB Sink Connectors:**
- `topics` - Which ksqlDB output topic to consume from
- `collection` - Target MongoDB collection name
- `document.id.strategy` - How to determine document `_id`
- `writemodel.strategy` - How to handle updates (ReplaceOne, UpdateOne, etc.)
- `transforms` - Data transformations before writing (e.g., wrapping key as `_id`)

#### `CQRS-Compose/mongo-sync-config/`
Configuration for optional MongoDB collection synchronization.

**Files:**
- `sync-config.js` - Defines populate and progragate rules between collections

**Purpose:**
Handles scenarios where CDC doesn't automatically update nested data. For example, when user data changes, the `users` updates via CDC, but nested user data in `jobs` needs manual synchronization.

---

#### `CQRS-Compose/mysql-init/`
MySQL database initialization scripts.

**Files:**
- `01-init.sql` - Creates database schema (tables, indexes)
- `02-example_data_creation.sql` - Inserts sample data
- `99-finish.sql` - Creates a table of health marker file for healthcheck

**Purpose:**
- Sets up initial write model schema
- Provides test data for CDC pipeline
- Signals completion for container healthcheck

---

#### `CQRS-Compose/register-connectors/`
Automation scripts for connector deployment.

**Files:**
- `register-connectors.sh` - Deploys all connector configurations

**Purpose:**
- Waits for Kafka Connect to be ready
- Reads JSON configs from `/connectors` directory
- POSTs configurations to Connect REST API
- Validates connector status

**Execution:** Runs automatically via `connector_register` service after Connect is healthy.

---

### `debezium-mongo-image/`
Custom Docker image with Debezium and MongoDB sink connector.

**Files:**
- `Dockerfile` - Build instructions
- `README.md` - Image documentation

**Purpose:**
Creates a Kafka Connect image that includes:
- Debezium MySQL CDC connector
- MongoDB Kafka sink connector
- Required dependencies

**Why needed:** Official Debezium image doesn't include MongoDB sink connector.

---

### `mongo-sync-service-Image/`
Custom Node.js service for MongoDB collection synchronization.

**Files:**
- `index.js` - Main application entry point
- `MongoSyncManager.js` - Core sync logic
- `package.json` - Node.js dependencies
- `Dockerfile` - Build instructions
- `config/sync-config.js` - Example configuration

**Purpose:**
Watches MongoDB change streams and synchronizes data between collections based on configured rules. This is NOT part of the CDC pipeline but complements it.

**Use cases:**
- Updating nested/embedded documents when source data changes
- Maintaining referential consistency across denormalized collections
- Custom business logic for data synchronization

---

## Service Configurations for CDC

### Redpanda (Kafka)
**Key Configuration:**
- `--kafka-addr` - Internal and external Kafka endpoints
- `--mode dev-container` - Single-node development mode
- Schema Registry on port 8081 for data contracts

**Why important:** Central message broker for all CDC events.

---

### MySQL
**Critical CDC Configuration:**
```yaml
command:
  - --server-id=223344         # Unique server identifier
  - --log-bin=mysql-bin        # Enable binary logging
  - --binlog-format=ROW        # Row-based replication
  - --binlog-row-image=FULL    # Capture all columns
```

**Why critical:** Without these settings, Debezium cannot capture changes. Binary logging must be enabled with ROW format for CDC to work.

**Healthcheck:** Waits for `init.done` file created by initialization scripts.

---

### MongoDB
**Critical CDC Configuration:**
```yaml
command: [--replSet, rs0, --bind_ip_all, --port, "27017"]
```

**Why critical:** MongoDB MUST run as a replica set (even single-node) for Change Streams to work. The Mongo Sync Service requires change streams to watch for updates.

**Healthcheck:** Initializes replica set `rs0` automatically on startup.

---

### Kafka Connect (Debezium)
**Key Configuration:**
```yaml
CONNECT_BOOTSTRAP_SERVERS: redpanda:9092
CONNECT_KEY_CONVERTER: org.apache.kafka.connect.json.JsonConverter
CONNECT_VALUE_CONVERTER: org.apache.kafka.connect.json.JsonConverter
CONNECT_PLUGIN_PATH: "/kafka/connect,/usr/share/java,..."
```

**Why important:** 
- Hosts both Debezium source and MongoDB sink connectors
- Converters must match ksqlDB expectations (JSON)
- Plugin path must include connector JARs

**Depends on:** Redpanda, MySQL, and MongoDB must be healthy before starting.

---

### Mongo Sync Service
**Key Configuration:**
```yaml
MONGO_URI: mongodb://mongo:27017/pixpro_readmodel?replicaSet=rs0&directConnection=true
CONFIG_FILE: /config/sync-config.js
```

**Why important:**
- Must connect to replica set for change streams
- Loads sync rules from config file
- Runs independently of CDC pipeline

---

## Getting Started

### Prerequisites
- Docker and Docker Compose installed
- At least 8GB RAM allocated to Docker
- Ports available: 3306, 8080, 8083, 8088, 19092, 27017, 8012

### Startup Sequence

1. **Build custom images** (if needed):
   ```bash
   cd debezium-mongo-image
   docker build -t serjunken1990/debezium-mongosink:1.0.0 .
   
   cd ../mongo-sync-service-Image
   docker build -t serjunken1990/mongo-sync-service:1.0.0 .
   ```

2. **Start the stack**:
   ```bash
   cd CQRS-Compose
   docker-compose up -d
   ```

3. **Verify services**:
   ```bash
   docker-compose ps
   ```

4. **Check connector status**:
   ```bash
   curl http://localhost:8083/connectors
   ```

### Service Endpoints

| Service | URL | Purpose |
|---------|-----|---------|
| Redpanda Console | http://localhost:8080 | Monitor topics and messages |
| Kafka Connect | http://localhost:8083 | Manage connectors |
| MySQL | localhost:3306 | Write model database |
| MongoDB | localhost:27017 | Read model database |
| Mongo Sync Service | http://localhost:8012 | Health and metrics |

---

## Troubleshooting

**Connectors not registered:**
```bash
docker-compose logs connector_register
```

**ksqlDB queries failing:**
- Check if source topic exists in Redpanda Console
- Verify Debezium connector is running
- Check ksqlDB logs for errors

**MongoDB not receiving data:**
```bash
docker-compose logs connect
docker-compose logs mongo-sync-service
```

**MySQL binlog not working:**
```bash
docker exec mysql_db mysql -u root -pdebezium -e "SHOW BINARY LOGS;"
```

---

## Stopping the System

```bash
docker-compose down        # Stop services, keep data
docker-compose down -v     # Stop services and delete all data
```

