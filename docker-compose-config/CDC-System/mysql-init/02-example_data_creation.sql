

USE pixpro_db;


INSERT INTO users (_id, username, email, password, created_at)
VALUES
(UUID(), 'example_user1', 'user1@example.com', 'password123', NOW()),
(UUID(), 'example_user2', 'user2@example.com', 'password456', NOW()),
(UUID(), 'example_user3', 'user3@example.com', 'password789', NOW());


SET @user1 := (SELECT _id FROM users WHERE username = 'example_user1' LIMIT 1);
SET @user2 := (SELECT _id FROM users WHERE username = 'example_user2' LIMIT 1);

INSERT INTO categories (_id, user_id, name)
VALUES
(UUID(), @user1, 'example_category_A'),
(UUID(), @user1, 'example_category_B'),
(UUID(), @user2, 'example_category_C');

SET @catA := (SELECT _id FROM categories WHERE name = 'example_category_A' LIMIT 1);
SET @catB := (SELECT _id FROM categories WHERE name = 'example_category_B' LIMIT 1);
SET @catC := (SELECT _id FROM categories WHERE name = 'example_category_C' LIMIT 1);

INSERT INTO batches (_id, categorie_id, created_at, operation)
VALUES
(UUID(), @catA, NOW(), 'example_operation_resize'),
(UUID(), @catA, NOW(), 'example_operation_crop'),
(UUID(), @catB, NOW(), 'example_operation_filter'),
(UUID(), @catC, NOW(), 'example_operation_rotate');

SET @batch1 := (SELECT _id FROM batches WHERE operation = 'example_operation_resize' LIMIT 1);
SET @batch2 := (SELECT _id FROM batches WHERE operation = 'example_operation_crop' LIMIT 1);
SET @batch3 := (SELECT _id FROM batches WHERE operation = 'example_operation_filter' LIMIT 1);

INSERT INTO image_requests (_id, user_id, batche_id, signed_url, processing_metadata, timestamp)
VALUES
(UUID(), @user1, @batch1, 'https://cdn.example.com/image1.jpg', '{"status":"completed","format":"jpg"}', NOW()),
(UUID(), @user1, @batch2, 'https://cdn.example.com/image2.png', '{"status":"processing","format":"png"}', NOW()),
(UUID(), @user2, @batch3, 'https://cdn.example.com/image3.webp', '{"status":"queued","format":"webp"}', NOW());
