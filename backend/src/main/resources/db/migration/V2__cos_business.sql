-- Business tables for the ZTCOS mobile app (home workbench, customers, visits, check-in, knowledge).

CREATE TABLE customer (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    name           VARCHAR(128) NOT NULL,
    customer_type  VARCHAR(20)  NOT NULL DEFAULT '线索',
    ribbon         VARCHAR(20)  NULL,
    source         VARCHAR(64)  NULL,
    industry       VARCHAR(64)  NULL,
    address        VARCHAR(255) NULL,
    latitude       DECIMAL(10, 7) NULL,
    longitude      DECIMAL(10, 7) NULL,
    owner_user_id  BIGINT       NOT NULL,
    level          INT          NULL,
    star_rating    INT          NULL,
    blacklisted    TINYINT(1)   NOT NULL DEFAULT 0,
    remark         VARCHAR(500) NULL,
    created_at     DATETIME(6)  NOT NULL,
    updated_at     DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_customer_name (name),
    KEY idx_customer_type (customer_type),
    CONSTRAINT fk_customer_owner FOREIGN KEY (owner_user_id) REFERENCES app_user (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE contact (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    customer_id BIGINT       NOT NULL,
    name        VARCHAR(64)  NOT NULL,
    title       VARCHAR(64)  NULL,
    phone       VARCHAR(32)  NOT NULL,
    is_primary  TINYINT(1)   NOT NULL DEFAULT 0,
    created_at  DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_contact_customer (customer_id),
    KEY idx_contact_phone (phone),
    CONSTRAINT fk_contact_customer FOREIGN KEY (customer_id) REFERENCES customer (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE customer_tag (
    id          BIGINT      NOT NULL AUTO_INCREMENT,
    customer_id BIGINT      NOT NULL,
    tag_code    VARCHAR(40) NOT NULL,
    tag_label   VARCHAR(40) NOT NULL,
    tone        VARCHAR(16) NOT NULL DEFAULT 'blue',
    created_at  DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    KEY idx_customer_tag_customer (customer_id),
    CONSTRAINT fk_customer_tag_customer FOREIGN KEY (customer_id) REFERENCES customer (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE visit_plan (
    id              BIGINT       NOT NULL AUTO_INCREMENT,
    theme           VARCHAR(128) NOT NULL,
    customer_id     BIGINT       NOT NULL,
    visit_date      DATE         NOT NULL,
    start_time      VARCHAR(5)   NOT NULL,
    end_time        VARCHAR(5)   NOT NULL,
    purpose         VARCHAR(32)  NOT NULL,
    status          VARCHAR(20)  NOT NULL DEFAULT '未开始',
    visitor_user_id BIGINT       NOT NULL,
    remark          VARCHAR(500) NULL,
    created_by      BIGINT       NOT NULL,
    created_at      DATETIME(6)  NOT NULL,
    updated_at      DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_visit_plan_date (visit_date),
    KEY idx_visit_plan_visitor (visitor_user_id),
    KEY idx_visit_plan_customer (customer_id),
    CONSTRAINT fk_visit_plan_customer FOREIGN KEY (customer_id) REFERENCES customer (id),
    CONSTRAINT fk_visit_plan_visitor FOREIGN KEY (visitor_user_id) REFERENCES app_user (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE follow_up (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    customer_id    BIGINT       NOT NULL,
    method         VARCHAR(16)  NOT NULL,
    content        TEXT         NOT NULL,
    next_plan      VARCHAR(500) NULL,
    author_user_id BIGINT       NOT NULL,
    follow_time    DATETIME(6)  NOT NULL,
    created_at     DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_follow_up_customer (customer_id),
    CONSTRAINT fk_follow_up_customer FOREIGN KEY (customer_id) REFERENCES customer (id) ON DELETE CASCADE,
    CONSTRAINT fk_follow_up_author FOREIGN KEY (author_user_id) REFERENCES app_user (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE reminder (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    customer_id    BIGINT       NOT NULL,
    follow_up_id   BIGINT       NULL,
    title          VARCHAR(200) NOT NULL,
    remind_at      DATETIME(6)  NOT NULL,
    owner_user_id  BIGINT       NOT NULL,
    done           TINYINT(1)   NOT NULL DEFAULT 0,
    done_at        DATETIME(6)  NULL,
    created_at     DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_reminder_owner (owner_user_id, done),
    KEY idx_reminder_customer (customer_id),
    CONSTRAINT fk_reminder_customer FOREIGN KEY (customer_id) REFERENCES customer (id) ON DELETE CASCADE,
    CONSTRAINT fk_reminder_owner FOREIGN KEY (owner_user_id) REFERENCES app_user (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE visit_checkin (
    id            BIGINT        NOT NULL AUTO_INCREMENT,
    customer_id   BIGINT        NOT NULL,
    visit_plan_id BIGINT        NULL,
    user_id       BIGINT        NOT NULL,
    checkin_time  DATETIME(6)   NOT NULL,
    latitude      DECIMAL(10, 7) NULL,
    longitude     DECIMAL(10, 7) NULL,
    address       VARCHAR(255)  NULL,
    distance_m    INT           NULL,
    created_at    DATETIME(6)   NOT NULL,
    PRIMARY KEY (id),
    KEY idx_checkin_user_time (user_id, checkin_time),
    KEY idx_checkin_customer (customer_id),
    CONSTRAINT fk_checkin_customer FOREIGN KEY (customer_id) REFERENCES customer (id),
    CONSTRAINT fk_checkin_user FOREIGN KEY (user_id) REFERENCES app_user (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE knowledge_article (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    category     VARCHAR(40)  NOT NULL,
    title        VARCHAR(200) NOT NULL,
    summary      VARCHAR(500) NULL,
    content      TEXT         NOT NULL,
    author_name  VARCHAR(64)  NULL,
    views        INT          NOT NULL DEFAULT 0,
    status       VARCHAR(20)  NOT NULL DEFAULT 'PUBLISHED',
    published_at DATE         NULL,
    created_at   DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_knowledge_category (category)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
