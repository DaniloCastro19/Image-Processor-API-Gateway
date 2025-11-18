USE pixpro_db;

INSERT INTO users (_id, username, email, password, created_at)
VALUES
(UUID(), 'example_user1', 'user1@example.com', 'password123', NOW()),
(UUID(), 'example_user2', 'user2@example.com', 'password456', NOW()),
(UUID(), 'example_user3', 'user3@example.com', 'password789', NOW());

SET @user1 := (SELECT _id FROM users WHERE username = 'example_user1' LIMIT 1);
SET @user2 := (SELECT _id FROM users WHERE username = 'example_user2' LIMIT 1);

INSERT INTO projects (_id, user_id, name)
VALUES
(UUID(), @user1, 'example_project_A'),
(UUID(), @user1, 'example_project_B'),
(UUID(), @user2, 'example_project_C');

SET @projA := (SELECT _id FROM projects WHERE name = 'example_project_A' LIMIT 1);
SET @projB := (SELECT _id FROM projects WHERE name = 'example_project_B' LIMIT 1);
SET @projC := (SELECT _id FROM projects WHERE name = 'example_project_C' LIMIT 1);

INSERT INTO batches (_id, project_id, created_at, operation)
VALUES
(UUID(), @projA, NOW(), 'example_operation_resize'),
(UUID(), @projA, NOW(), 'example_operation_crop'),
(UUID(), @projB, NOW(), 'example_operation_filter'),
(UUID(), @projC, NOW(), 'example_operation_rotate');

SET @batch1 := (SELECT _id FROM batches WHERE operation = 'example_operation_resize' LIMIT 1);
SET @batch2 := (SELECT _id FROM batches WHERE operation = 'example_operation_crop' LIMIT 1);
SET @batch3 := (SELECT _id FROM batches WHERE operation = 'example_operation_filter' LIMIT 1);

INSERT INTO image_requests (_id, user_id, batch_id, signed_url, processing_metadata, timestamp)
VALUES
(UUID(), @user1, @batch1, 'https://cdn.example.com/image1.jpg', '{"status":"completed","format":"jpg"}', NOW()),
(UUID(), @user1, @batch2, 'https://cdn.example.com/image2.png', '{"status":"processing","format":"png"}', NOW()),
(UUID(), @user2, @batch3, 'https://cdn.example.com/image3.webp', '{"status":"queued","format":"webp"}', NOW());
