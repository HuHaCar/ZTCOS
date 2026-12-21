-- Extra columns/tables for attachments, check-in photos and in-app notifications.

ALTER TABLE visit_checkin ADD COLUMN photo_url VARCHAR(255) NULL AFTER distance_m;

CREATE TABLE follow_up_attachment (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    follow_up_id BIGINT       NOT NULL,
    file_url     VARCHAR(255) NOT NULL,
    file_name    VARCHAR(160) NULL,
    created_at   DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_follow_up_attachment_follow (follow_up_id),
    CONSTRAINT fk_follow_up_attachment_follow FOREIGN KEY (follow_up_id) REFERENCES follow_up (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE app_notification (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    user_id    BIGINT       NOT NULL,
    title      VARCHAR(200) NOT NULL,
    content    VARCHAR(500) NULL,
    type       VARCHAR(32)  NOT NULL DEFAULT 'SYSTEM',
    related_id BIGINT       NULL,
    is_read    TINYINT(1)   NOT NULL DEFAULT 0,
    created_at DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_notification_user (user_id, is_read),
    CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- A few starter notifications for each account so the message centre is not empty after migration.
INSERT INTO app_notification (user_id, title, content, type, is_read, created_at)
SELECT id, '欢迎使用 ZTCOS', '请及时查看今日拜访计划与跟进提醒。', 'SYSTEM', 0, NOW(6) FROM app_user;
INSERT INTO app_notification (user_id, title, content, type, is_read, created_at)
SELECT id, '跟进提醒', '有客户超过 3 天未跟进，请到「跟进提醒」中处理。', 'REMINDER', 0, DATE_SUB(NOW(6), INTERVAL 2 HOUR) FROM app_user;
INSERT INTO app_notification (user_id, title, content, type, is_read, created_at)
SELECT id, '知识库更新', '知识库已新增 100 篇销售资料，欢迎查阅。', 'KNOWLEDGE', 1, DATE_SUB(NOW(6), INTERVAL 1 DAY) FROM app_user;
