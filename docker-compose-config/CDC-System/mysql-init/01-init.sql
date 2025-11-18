CREATE USER IF NOT EXISTS 'debezium'@'%' IDENTIFIED BY 'debezium';
GRANT SELECT, RELOAD, SHOW DATABASES, REPLICATION SLAVE, REPLICATION CLIENT ON *.* TO 'debezium'@'%';
FLUSH PRIVILEGES;

USE pixpro_db;

CREATE TABLE users (
    _id CHAR(36) NOT NULL DEFAULT (UUID()),
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (_id)
);

CREATE TABLE projects (
    _id CHAR(36) NOT NULL DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    PRIMARY KEY (_id),
    FOREIGN KEY (user_id) REFERENCES users(_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE TABLE batches (
    _id CHAR(36) NOT NULL DEFAULT (UUID()),
    project_id CHAR(36) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    operation VARCHAR(255),
    PRIMARY KEY (_id),
    FOREIGN KEY (project_id) REFERENCES projects(_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE TABLE image_requests (
    _id CHAR(36) NOT NULL DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    batch_id CHAR(36) NOT NULL,
    signed_url TEXT NOT NULL,
    processing_metadata TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (_id),
    FOREIGN KEY (user_id) REFERENCES users(_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (batch_id) REFERENCES batches(_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_batches_project_id ON batches(project_id);
CREATE INDEX idx_image_requests_user_id ON image_requests(user_id);
CREATE INDEX idx_image_requests_batch_id ON image_requests(batch_id);
