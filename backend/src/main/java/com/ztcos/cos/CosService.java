package com.ztcos.cos;

import com.ztcos.common.ApiException;
import com.ztcos.user.AppUser;
import com.ztcos.user.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.simple.SimpleJdbcInsert;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.sql.Date;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.text.DecimalFormat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** ZTCOS 业务逻辑，基于 MySQL（表结构见 V2__cos_business.sql）。 */
@Service
public class CosService {

    private static final DateTimeFormatter DATE_SLASH = DateTimeFormatter.ofPattern("yyyy/MM/dd");
    private static final DateTimeFormatter DATETIME_SLASH = DateTimeFormatter.ofPattern("yyyy/MM/dd HH:mm");
    private static final DateTimeFormatter TIME_HM = DateTimeFormatter.ofPattern("HH:mm");
    private static final double NEARBY_LAT = 22.6600;
    private static final double NEARBY_LNG = 114.0300;

    private final JdbcTemplate jdbc;
    private final AppUserRepository userRepository;

    public CosService(JdbcTemplate jdbc, AppUserRepository userRepository) {
        this.jdbc = jdbc;
        this.userRepository = userRepository;
    }

    // ------------------------------------------------------------------ 首页

    public Map<String, Object> home(Long userId, String weekStartStr, String dateStr) {
        LocalDate selectedDate = parseDate(dateStr, true);
        LocalDate weekStart = weekStartStr == null || weekStartStr.isBlank()
                ? selectedDate.minusDays(selectedDate.getDayOfWeek().getValue() % 7)
                : parseDate(weekStartStr, false);
        LocalDate weekEnd = weekStart.plusDays(6);

        // 当前登录人在该日期有拜访计划时，周历对应日期显示蓝点。
        List<LocalDate> dotDates = jdbc.query(
                "SELECT DISTINCT visit_date FROM visit_plan WHERE visitor_user_id = ? AND visit_date BETWEEN ? AND ?",
                (rs, i) -> rs.getDate(1).toLocalDate(),
                userId, Date.valueOf(weekStart), Date.valueOf(weekEnd));
        Set<LocalDate> dots = new HashSet<>(dotDates);

        List<Map<String, Object>> weekDates = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate d = weekStart.plusDays(i);
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("day", d.getDayOfMonth());
            item.put("date", d.toString());
            item.put("dot", dots.contains(d));
            weekDates.add(item);
        }

        List<Map<String, Object>> plans = queryPlans(
                "WHERE p.visit_date = ? AND p.visitor_user_id = ?", Date.valueOf(selectedDate), userId);
        Integer reminderCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM reminder WHERE owner_user_id = ? AND done = 0", Integer.class, userId);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("date", selectedDate.toString());
        result.put("weekDates", weekDates);
        result.put("plans", plans);
        result.put("reminderCount", reminderCount == null ? 0 : reminderCount);
        return result;
    }

    // ------------------------------------------------------------- 客户

    // 通过关联子查询取主联系人，使列表卡片一次查询即可拿到姓名/职务/电话。
    private static final String CUSTOMER_SELECT =
            "SELECT c.id, c.name, c.customer_type, c.ribbon, c.source, c.industry, c.address, c.latitude, c.longitude, "
                    + "c.level, c.star_rating, c.blacklisted, c.remark, "
                    + "DATE_FORMAT(c.created_at, '%Y/%m/%d') AS created_date, u.display_name AS owner_name, "
                    + "(SELECT ct.name FROM contact ct WHERE ct.customer_id = c.id ORDER BY ct.is_primary DESC, ct.id ASC LIMIT 1) AS contact_name, "
                    + "(SELECT ct.title FROM contact ct WHERE ct.customer_id = c.id ORDER BY ct.is_primary DESC, ct.id ASC LIMIT 1) AS contact_title, "
                    + "(SELECT ct.phone FROM contact ct WHERE ct.customer_id = c.id ORDER BY ct.is_primary DESC, ct.id ASC LIMIT 1) AS phone "
                    + "FROM customer c JOIN app_user u ON u.id = c.owner_user_id ";

    public List<Map<String, Object>> listCustomers(String type, String q) {
        StringBuilder sql = new StringBuilder(CUSTOMER_SELECT).append("WHERE 1=1 ");
        List<Object> args = new ArrayList<>();
        if (type != null && !type.isBlank() && !"全部".equals(type)) {
            sql.append("AND c.customer_type = ? ");
            args.add(type);
        }
        if (q != null && !q.isBlank()) {
            String like = "%" + q.trim() + "%";
            sql.append("AND (c.name LIKE ? OR EXISTS (SELECT 1 FROM contact ct2 WHERE ct2.customer_id = c.id AND (ct2.name LIKE ? OR ct2.phone LIKE ?))) ");
            args.add(like);
            args.add(like);
            args.add(like);
        }
        sql.append("ORDER BY c.id DESC");
        return jdbc.query(sql.toString(), (rs, rowNum) -> toCustomer(rs), args.toArray());
    }

    public Map<String, Object> getCustomerDetail(Long id) {
        List<Map<String, Object>> rows = jdbc.query(CUSTOMER_SELECT + "WHERE c.id = ?", (rs, rowNum) -> toCustomer(rs), id);
        if (rows.isEmpty()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "客户不存在");
        }
        Map<String, Object> customer = rows.get(0);

        List<Map<String, Object>> contacts = jdbc.query(
                "SELECT id, name, title, phone, is_primary FROM contact WHERE customer_id = ? ORDER BY is_primary DESC, id ASC",
                (rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("name", rs.getString("name"));
                    m.put("title", rs.getString("title"));
                    m.put("phone", rs.getString("phone"));
                    m.put("isPrimary", rs.getBoolean("is_primary"));
                    return m;
                }, id);
        customer.put("contacts", contacts);

        List<Map<String, Object>> follows = jdbc.query(
                "SELECT f.id, DATE_FORMAT(f.follow_time, '%Y/%m/%d %H:%i') AS date_str, f.method, f.content, f.next_plan, u.display_name AS author_name "
                        + "FROM follow_up f JOIN app_user u ON u.id = f.author_user_id WHERE f.customer_id = ? ORDER BY f.follow_time DESC, f.id DESC",
                (rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    long followId = rs.getLong("id");
                    m.put("id", followId);
                    m.put("date", rs.getString("date_str"));
                    m.put("method", rs.getString("method"));
                    m.put("content", rs.getString("content"));
                    m.put("next", rs.getString("next_plan"));
                    m.put("author", rs.getString("author_name"));
                    m.put("attachments", jdbc.queryForList(
                            "SELECT file_url FROM follow_up_attachment WHERE follow_up_id = ? ORDER BY id ASC",
                            String.class, followId));
                    return m;
                }, id);
        customer.put("follows", follows);
        customer.put("plans", queryPlans("WHERE p.customer_id = ?", id));
        return customer;
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> createCustomer(Long userId, Map<String, Object> body) {
        String name = text(body.get("name"));
        String contactName = text(body.get("contactName"));
        String phone = text(body.get("phone"));
        if (name == null) {
            throw badRequest("请输入客户名称");
        }
        if (contactName == null) {
            throw badRequest("请输入联系人");
        }
        if (phone == null) {
            throw badRequest("请输入手机号");
        }
        LocalDateTime now = LocalDateTime.now();

        // 新增线索时同时创建客户、主联系人和蓝色 NEW 标签。
        SimpleJdbcInsert insert = new SimpleJdbcInsert(jdbc).withTableName("customer").usingGeneratedKeyColumns("id");
        Map<String, Object> params = new HashMap<>();
        params.put("name", name);
        params.put("customer_type", "线索");
        params.put("ribbon", null);
        params.put("source", firstNonNull(text(body.get("source")), "主动开发"));
        params.put("industry", text(body.get("industry")));
        params.put("address", text(body.get("address")));
        params.put("latitude", decimalOrNull(body.get("latitude")));
        params.put("longitude", decimalOrNull(body.get("longitude")));
        params.put("owner_user_id", userId);
        params.put("level", null);
        params.put("star_rating", null);
        params.put("blacklisted", false);
        params.put("remark", text(body.get("remark")));
        params.put("created_at", now);
        params.put("updated_at", now);
        Number key = insert.executeAndReturnKey(params);
        long customerId = key.longValue();

        SimpleJdbcInsert contactInsert = new SimpleJdbcInsert(jdbc).withTableName("contact").usingGeneratedKeyColumns("id");
        Map<String, Object> contact = new HashMap<>();
        contact.put("customer_id", customerId);
        contact.put("name", contactName);
        contact.put("title", firstNonNull(text(body.get("contactTitle")), "联系人"));
        contact.put("phone", phone);
        contact.put("is_primary", true);
        contact.put("created_at", now);
        contactInsert.executeAndReturnKey(contact);

        addTag(customerId, "NEW", "NEW", "blue", now);
        return getCustomerDetail(customerId);
    }

    public List<Map<String, Object>> listContacts(String q) {
        StringBuilder sql = new StringBuilder(
                "SELECT ct.id, ct.name, ct.title, ct.phone, c.id AS customer_id, c.name AS customer_name "
                        + "FROM contact ct JOIN customer c ON c.id = ct.customer_id WHERE 1=1 ");
        List<Object> args = new ArrayList<>();
        if (q != null && !q.isBlank()) {
            String like = "%" + q.trim() + "%";
            sql.append("AND (ct.name LIKE ? OR ct.phone LIKE ? OR c.name LIKE ?) ");
            args.add(like);
            args.add(like);
            args.add(like);
        }
        sql.append("ORDER BY ct.id DESC");
        return jdbc.query(sql.toString(), (rs, i) -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", rs.getLong("id"));
            m.put("customerId", rs.getLong("customer_id"));
            m.put("name", rs.getString("name"));
            m.put("title", rs.getString("title"));
            m.put("phone", rs.getString("phone"));
            m.put("customerName", rs.getString("customer_name"));
            return m;
        }, args.toArray());
    }

    // ----------------------------------------------------------- 访客计划

    public List<Map<String, Object>> listPlans() {
        return queryPlans("");
    }

    public Map<String, Object> createPlan(Long userId, Map<String, Object> body) {
        String theme = text(body.get("theme"));
        if (theme == null) {
            throw badRequest("请输入拜访主题");
        }
        long customerId;
        Long suppliedCustomerId = longOrNull(body.get("customerId"));
        if (suppliedCustomerId != null) {
            Integer exists = jdbc.queryForObject("SELECT COUNT(*) FROM customer WHERE id = ?", Integer.class, suppliedCustomerId);
            if (exists == null || exists == 0) {
                throw badRequest("请选择已有客户");
            }
            customerId = suppliedCustomerId;
        } else {
            String companyName = text(body.get("companyName"));
            if (companyName == null) {
                throw badRequest("请选择客户");
            }
            List<Long> ids = jdbc.queryForList("SELECT id FROM customer WHERE name = ? LIMIT 1", Long.class, companyName);
            if (ids.isEmpty()) {
                throw badRequest("客户不存在，请先在客户管理中新增线索");
            }
            customerId = ids.get(0);
        }
        LocalDate visitDate = parseDate(text(body.get("date")), true);
        LocalDateTime now = LocalDateTime.now();

        SimpleJdbcInsert insert = new SimpleJdbcInsert(jdbc).withTableName("visit_plan").usingGeneratedKeyColumns("id");
        Map<String, Object> params = new HashMap<>();
        params.put("theme", theme);
        params.put("customer_id", customerId);
        params.put("visit_date", Date.valueOf(visitDate));
        params.put("start_time", firstNonNull(text(body.get("startTime")), "09:00"));
        params.put("end_time", firstNonNull(text(body.get("endTime")), "10:00"));
        params.put("purpose", firstNonNull(text(body.get("purpose")), "开发新客户"));
        params.put("status", "未开始");
        params.put("visitor_user_id", userId);
        params.put("remark", text(body.get("remark")));
        params.put("created_by", userId);
        params.put("created_at", now);
        params.put("updated_at", now);
        long planId = insert.executeAndReturnKey(params).longValue();
        return queryPlans("WHERE p.id = ?", planId).get(0);
    }

    private List<Map<String, Object>> queryPlans(String whereClause, Object... args) {
        String sql = "SELECT p.id, DATE_FORMAT(p.visit_date, '%Y/%m/%d') AS date_str, p.start_time, p.end_time, p.theme, p.status, "
                + "p.customer_id, c.name AS company_name, p.purpose, u.display_name AS visitor_name, p.remark "
                + "FROM visit_plan p JOIN customer c ON c.id = p.customer_id JOIN app_user u ON u.id = p.visitor_user_id "
                + whereClause + " ORDER BY p.visit_date DESC, p.start_time ASC, p.id DESC";
        return jdbc.query(sql, (rs, i) -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", rs.getLong("id"));
            m.put("date", rs.getString("date_str"));
            m.put("startTime", rs.getString("start_time"));
            m.put("endTime", rs.getString("end_time"));
            m.put("theme", rs.getString("theme"));
            m.put("status", rs.getString("status"));
            m.put("customerId", rs.getLong("customer_id"));
            m.put("companyName", rs.getString("company_name"));
            m.put("purpose", rs.getString("purpose"));
            m.put("visitor", rs.getString("visitor_name"));
            m.put("remark", rs.getString("remark"));
            return m;
        }, args);
    }

    // ------------------------------------------------------------ 跟进记录

    public Map<String, Object> createFollowUp(Long userId, Map<String, Object> body) {
        Long customerId = longOrNull(body.get("customerId"));
        if (customerId == null) {
            throw badRequest("请选择客户");
        }
        Integer exists = jdbc.queryForObject("SELECT COUNT(*) FROM customer WHERE id = ?", Integer.class, customerId);
        if (exists == null || exists == 0) {
            throw badRequest("客户不存在");
        }
        String content = text(body.get("content"));
        if (content == null) {
            throw badRequest("请输入跟进内容");
        }
        LocalDateTime now = LocalDateTime.now();
        SimpleJdbcInsert insert = new SimpleJdbcInsert(jdbc).withTableName("follow_up").usingGeneratedKeyColumns("id");
        Map<String, Object> params = new HashMap<>();
        params.put("customer_id", customerId);
        params.put("method", firstNonNull(text(body.get("method")), "电话"));
        params.put("content", content);
        params.put("next_plan", text(body.get("next")));
        params.put("author_user_id", userId);
        params.put("follow_time", now);
        params.put("created_at", now);
        long id = insert.executeAndReturnKey(params).longValue();

        // 可选图片附件（最多 3 张），URL 已经通过 /api/files/upload 上传获得。
        List<String> attachmentUrls = new ArrayList<>();
        Object rawAttachments = body.get("attachments");
        if (rawAttachments instanceof List<?> list) {
            SimpleJdbcInsert attInsert = new SimpleJdbcInsert(jdbc).withTableName("follow_up_attachment").usingGeneratedKeyColumns("id");
            for (Object item : list) {
                String url = text(item);
                if (url == null || attachmentUrls.size() >= 3) {
                    continue;
                }
                Map<String, Object> ap = new HashMap<>();
                ap.put("follow_up_id", id);
                ap.put("file_url", url);
                ap.put("file_name", null);
                ap.put("created_at", now);
                attInsert.executeAndReturnKey(ap);
                attachmentUrls.add(url);
            }
        }

        // 可选下次跟进提醒时间：保存跟进时同步生成一条提醒和一条站内消息。
        boolean reminderCreated = false;
        String remindAtText = text(body.get("remindAt"));
        if (remindAtText != null) {
            LocalDateTime remindAt = parseDateTime(remindAtText, "下次跟进时间格式不正确，应为 yyyy-MM-dd HH:mm");
            String nextPlan = text(body.get("next"));
            String reminderTitle = nextPlan != null ? nextPlan : "跟进提醒：" + requireCustomer(customerId);
            SimpleJdbcInsert rInsert = new SimpleJdbcInsert(jdbc).withTableName("reminder").usingGeneratedKeyColumns("id");
            Map<String, Object> rp = new HashMap<>();
            rp.put("customer_id", customerId);
            rp.put("follow_up_id", id);
            rp.put("title", reminderTitle);
            rp.put("remind_at", remindAt);
            rp.put("owner_user_id", userId);
            rp.put("done", false);
            rp.put("done_at", null);
            rp.put("created_at", now);
            long reminderId = rInsert.executeAndReturnKey(rp).longValue();
            createNotification(userId, "新的跟进提醒", reminderTitle + "（" + requireCustomer(customerId) + "）", "REMINDER", reminderId);
            reminderCreated = true;
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", id);
        result.put("date", now.format(DATETIME_SLASH));
        result.put("method", params.get("method"));
        result.put("content", content);
        result.put("next", params.get("next_plan"));
        result.put("author", displayName(userId));
        result.put("attachments", attachmentUrls);
        result.put("reminderCreated", reminderCreated);
        return result;
    }

    // ------------------------------------------------------------- 跟进提醒

    public List<Map<String, Object>> listReminders(Long userId) {
        LocalDateTime now = LocalDateTime.now();
        return jdbc.query(
                "SELECT r.id, r.customer_id, c.name AS customer_name, r.title, r.remind_at, r.done "
                        + "FROM reminder r JOIN customer c ON c.id = r.customer_id WHERE r.owner_user_id = ? "
                        + "ORDER BY r.done ASC, r.remind_at ASC, r.id ASC",
                (rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    // 超时状态在查询时实时计算：未完成且提醒时间已过的即为超时。
                    boolean done = rs.getBoolean("done");
                    LocalDateTime remindAt = rs.getTimestamp("remind_at").toLocalDateTime();
                    m.put("id", rs.getLong("id"));
                    m.put("customerId", rs.getLong("customer_id"));
                    m.put("customerName", rs.getString("customer_name"));
                    m.put("title", rs.getString("title"));
                    m.put("due", remindAt.format(DATETIME_SLASH));
                    m.put("overdue", !done && remindAt.isBefore(now));
                    m.put("done", done);
                    return m;
                }, userId);
    }

    public Map<String, Object> toggleReminder(Long userId, Long id, boolean done) {
        int updated;
        if (done) {
            updated = jdbc.update("UPDATE reminder SET done = 1, done_at = ? WHERE id = ? AND owner_user_id = ?",
                    Timestamp.valueOf(LocalDateTime.now()), id, userId);
        } else {
            updated = jdbc.update("UPDATE reminder SET done = 0, done_at = NULL WHERE id = ? AND owner_user_id = ?",
                    id, userId);
        }
        if (updated == 0) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "提醒不存在");
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", id);
        result.put("done", done);
        return result;
    }

    // ------------------------------------------------------- 客户编辑

    public List<Map<String, Object>> listUsers() {
        return jdbc.query(
                "SELECT id, username, display_name, role FROM app_user WHERE enabled = 1 ORDER BY id ASC",
                (rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("username", rs.getString("username"));
                    m.put("displayName", rs.getString("display_name"));
                    m.put("role", rs.getString("role"));
                    return m;
                });
    }

    public Map<String, Object> updateCustomer(Long userId, Long id, Map<String, Object> body) {
        requireCustomer(id);
        List<String> sets = new ArrayList<>();
        List<Object> args = new ArrayList<>();
        if (body.containsKey("name")) {
            String v = text(body.get("name"));
            if (v == null) {
                throw badRequest("客户名称不能为空");
            }
            sets.add("name = ?");
            args.add(v);
        }
        if (body.containsKey("type")) {
            String v = text(body.get("type"));
            if (v == null || !Set.of("线索", "潜在客户", "签约客户", "成交客户").contains(v)) {
                throw badRequest("客户类型不合法");
            }
            sets.add("customer_type = ?");
            args.add(v);
        }
        if (body.containsKey("ribbon")) {
            String v = text(body.get("ribbon"));
            if (v != null && !Set.of("谈判", "搁置", "下降").contains(v)) {
                throw badRequest("商机阶段不合法");
            }
            sets.add("ribbon = ?");
            args.add(v);
        }
        if (body.containsKey("source")) {
            sets.add("source = ?");
            args.add(text(body.get("source")));
        }
        if (body.containsKey("industry")) {
            sets.add("industry = ?");
            args.add(text(body.get("industry")));
        }
        if (body.containsKey("address")) {
            sets.add("address = ?");
            args.add(text(body.get("address")));
        }
        if (body.containsKey("remark")) {
            sets.add("remark = ?");
            args.add(text(body.get("remark")));
        }
        if (body.containsKey("ownerUserId")) {
            Long ownerId = longOrNull(body.get("ownerUserId"));
            if (ownerId == null) {
                throw badRequest("请选择负责人");
            }
            Integer ownerExists = jdbc.queryForObject("SELECT COUNT(*) FROM app_user WHERE id = ?", Integer.class, ownerId);
            if (ownerExists == null || ownerExists == 0) {
                throw badRequest("负责人不存在");
            }
            sets.add("owner_user_id = ?");
            args.add(ownerId);
        }
        if (!sets.isEmpty()) {
            sets.add("updated_at = NOW(6)");
            args.add(id);
            jdbc.update("UPDATE customer SET " + String.join(", ", sets) + " WHERE id = ?", args.toArray());
        }
        return getCustomerDetail(id);
    }

    public Map<String, Object> addCustomerTag(Long customerId, Map<String, Object> body) {
        requireCustomer(customerId);
        String label = text(body.get("label"));
        if (label == null) {
            throw badRequest("请输入标签内容");
        }
        String tone = firstNonNull(text(body.get("tone")), "blue");
        String code = firstNonNull(text(body.get("code")), "MANUAL_" + System.currentTimeMillis());
        addTag(customerId, code, label, tone, LocalDateTime.now());
        return getCustomerDetail(customerId);
    }

    public Map<String, Object> deleteCustomerTag(Long customerId, Long tagId) {
        jdbc.update("DELETE FROM customer_tag WHERE id = ? AND customer_id = ?", tagId, customerId);
        return getCustomerDetail(customerId);
    }

    public Map<String, Object> addContact(Long customerId, Map<String, Object> body) {
        requireCustomer(customerId);
        String name = text(body.get("name"));
        String phone = text(body.get("phone"));
        if (name == null) {
            throw badRequest("请输入联系人姓名");
        }
        if (phone == null) {
            throw badRequest("请输入联系电话");
        }
        boolean primary = Boolean.TRUE.equals(body.get("isPrimary"));
        if (primary) {
            jdbc.update("UPDATE contact SET is_primary = 0 WHERE customer_id = ?", customerId);
        }
        SimpleJdbcInsert insert = new SimpleJdbcInsert(jdbc).withTableName("contact").usingGeneratedKeyColumns("id");
        Map<String, Object> params = new HashMap<>();
        params.put("customer_id", customerId);
        params.put("name", name);
        params.put("title", text(body.get("title")));
        params.put("phone", phone);
        params.put("is_primary", primary);
        params.put("created_at", LocalDateTime.now());
        insert.executeAndReturnKey(params);
        return getCustomerDetail(customerId);
    }

    public Map<String, Object> updateContact(Long customerId, Long contactId, Map<String, Object> body) {
        requireCustomer(customerId);
        List<String> sets = new ArrayList<>();
        List<Object> args = new ArrayList<>();
        if (body.containsKey("name")) {
            String v = text(body.get("name"));
            if (v == null) {
                throw badRequest("请输入联系人姓名");
            }
            sets.add("name = ?");
            args.add(v);
        }
        if (body.containsKey("title")) {
            sets.add("title = ?");
            args.add(text(body.get("title")));
        }
        if (body.containsKey("phone")) {
            String v = text(body.get("phone"));
            if (v == null) {
                throw badRequest("请输入联系电话");
            }
            sets.add("phone = ?");
            args.add(v);
        }
        if (Boolean.TRUE.equals(body.get("isPrimary"))) {
            jdbc.update("UPDATE contact SET is_primary = 0 WHERE customer_id = ?", customerId);
            sets.add("is_primary = 1");
        }
        if (!sets.isEmpty()) {
            args.add(contactId);
            args.add(customerId);
            jdbc.update("UPDATE contact SET " + String.join(", ", sets) + " WHERE id = ? AND customer_id = ?", args.toArray());
        }
        return getCustomerDetail(customerId);
    }

    public Map<String, Object> deleteContact(Long customerId, Long contactId) {
        jdbc.update("DELETE FROM contact WHERE id = ? AND customer_id = ?", contactId, customerId);
        return getCustomerDetail(customerId);
    }

    public Map<String, Object> updatePlan(Long id, Map<String, Object> body) {
        Integer exists = jdbc.queryForObject("SELECT COUNT(*) FROM visit_plan WHERE id = ?", Integer.class, id);
        if (exists == null || exists == 0) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "计划不存在");
        }
        List<String> sets = new ArrayList<>();
        List<Object> args = new ArrayList<>();
        if (body.containsKey("theme")) {
            String v = text(body.get("theme"));
            if (v == null) {
                throw badRequest("请输入拜访主题");
            }
            sets.add("theme = ?");
            args.add(v);
        }
        if (body.containsKey("customerId")) {
            Long cid = longOrNull(body.get("customerId"));
            if (cid == null) {
                throw badRequest("请选择拜访客户");
            }
            requireCustomer(cid);
            sets.add("customer_id = ?");
            args.add(cid);
        }
        if (body.containsKey("date")) {
            sets.add("visit_date = ?");
            args.add(Date.valueOf(parseDate(text(body.get("date")), true)));
        }
        if (body.containsKey("startTime")) {
            sets.add("start_time = ?");
            args.add(firstNonNull(text(body.get("startTime")), "09:00"));
        }
        if (body.containsKey("endTime")) {
            sets.add("end_time = ?");
            args.add(firstNonNull(text(body.get("endTime")), "10:00"));
        }
        if (body.containsKey("purpose")) {
            sets.add("purpose = ?");
            args.add(firstNonNull(text(body.get("purpose")), "开发新客户"));
        }
        if (body.containsKey("remark")) {
            sets.add("remark = ?");
            args.add(text(body.get("remark")));
        }
        if (!sets.isEmpty()) {
            sets.add("updated_at = NOW(6)");
            args.add(id);
            jdbc.update("UPDATE visit_plan SET " + String.join(", ", sets) + " WHERE id = ?", args.toArray());
        }
        return queryPlans("WHERE p.id = ?", id).get(0);
    }

    public Map<String, Object> cancelPlan(Long id) {
        int updated = jdbc.update("UPDATE visit_plan SET status = '已取消', updated_at = NOW(6) WHERE id = ?", id);
        if (updated == 0) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "计划不存在");
        }
        return queryPlans("WHERE p.id = ?", id).get(0);
    }

    public Map<String, Object> customerQr(Long id) {
        requireCustomer(id);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("customerId", id);
        result.put("customerContent", "ztcos://customer/" + id);
        result.put("checkinContent", "ztcos://checkin?customerId=" + id);
        return result;
    }

    // --------------------------------------------------- 提醒与站内消息

    public Map<String, Object> createReminder(Long userId, Map<String, Object> body) {
        Long customerId = longOrNull(body.get("customerId"));
        if (customerId == null) {
            throw badRequest("请选择客户");
        }
        String customerName = requireCustomer(customerId);
        String title = text(body.get("title"));
        if (title == null) {
            throw badRequest("请输入提醒内容");
        }
        LocalDateTime remindAt = parseDateTime(text(body.get("remindAt")), "提醒时间格式不正确，应为 yyyy-MM-dd HH:mm");
        LocalDateTime now = LocalDateTime.now();
        SimpleJdbcInsert insert = new SimpleJdbcInsert(jdbc).withTableName("reminder").usingGeneratedKeyColumns("id");
        Map<String, Object> params = new HashMap<>();
        params.put("customer_id", customerId);
        params.put("follow_up_id", null);
        params.put("title", title);
        params.put("remind_at", remindAt);
        params.put("owner_user_id", userId);
        params.put("done", false);
        params.put("done_at", null);
        params.put("created_at", now);
        long id = insert.executeAndReturnKey(params).longValue();
        createNotification(userId, "新的跟进提醒", title + "（" + customerName + "）", "REMINDER", id);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", id);
        result.put("customerId", customerId);
        result.put("customerName", customerName);
        result.put("title", title);
        result.put("due", remindAt.format(DATETIME_SLASH));
        result.put("overdue", false);
        result.put("done", false);
        return result;
    }

    public List<Map<String, Object>> listNotifications(Long userId) {
        return jdbc.query(
                "SELECT id, title, content, type, related_id, is_read, DATE_FORMAT(created_at, '%Y/%m/%d %H:%i') AS time_str "
                        + "FROM app_notification WHERE user_id = ? ORDER BY id DESC LIMIT 100",
                (rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("title", rs.getString("title"));
                    m.put("content", rs.getString("content"));
                    m.put("type", rs.getString("type"));
                    m.put("relatedId", rs.getObject("related_id"));
                    m.put("read", rs.getBoolean("is_read"));
                    m.put("time", rs.getString("time_str"));
                    return m;
                }, userId);
    }

    public Map<String, Object> markNotificationRead(Long userId, Long id, boolean read) {
        int updated = jdbc.update("UPDATE app_notification SET is_read = ? WHERE id = ? AND user_id = ?", read ? 1 : 0, id, userId);
        if (updated == 0) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "消息不存在");
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", id);
        result.put("read", read);
        return result;
    }

    public Map<String, Object> markAllNotificationsRead(Long userId) {
        int updated = jdbc.update("UPDATE app_notification SET is_read = 1 WHERE user_id = ? AND is_read = 0", userId);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("updated", updated);
        return result;
    }

    private void createNotification(Long userId, String title, String content, String type, Long relatedId) {
        SimpleJdbcInsert insert = new SimpleJdbcInsert(jdbc).withTableName("app_notification").usingGeneratedKeyColumns("id");
        Map<String, Object> p = new HashMap<>();
        p.put("user_id", userId);
        p.put("title", title);
        p.put("content", content);
        p.put("type", type);
        p.put("related_id", relatedId);
        p.put("is_read", false);
        p.put("created_at", LocalDateTime.now());
        insert.executeAndReturnKey(p);
    }

    private String requireCustomer(Long customerId) {
        List<String> names = jdbc.queryForList("SELECT name FROM customer WHERE id = ?", String.class, customerId);
        if (names.isEmpty()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "客户不存在");
        }
        return names.get(0);
    }

    public Map<String, Object> incrementArticleViews(Long id) {
        int updated = jdbc.update("UPDATE knowledge_article SET views = views + 1 WHERE id = ? AND status = 'PUBLISHED'", id);
        if (updated == 0) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "文章不存在");
        }
        Integer views = jdbc.queryForObject("SELECT views FROM knowledge_article WHERE id = ?", Integer.class, id);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", id);
        result.put("views", views);
        return result;
    }

    // ------------------------------------------------------------- 知识库

    public List<Map<String, Object>> listArticles(String category) {
        StringBuilder sql = new StringBuilder(
                "SELECT id, category, title, summary, content, author_name, views, "
                        + "COALESCE(DATE_FORMAT(published_at, '%Y/%m/%d'), DATE_FORMAT(created_at, '%Y/%m/%d')) AS date_str "
                        + "FROM knowledge_article WHERE status = 'PUBLISHED' ");
        List<Object> args = new ArrayList<>();
        if (category != null && !category.isBlank() && !"全部".equals(category)) {
            sql.append("AND category = ? ");
            args.add(category);
        }
        sql.append("ORDER BY published_at DESC, id DESC");
        return jdbc.query(sql.toString(), (rs, i) -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", rs.getLong("id"));
            m.put("category", rs.getString("category"));
            m.put("title", rs.getString("title"));
            m.put("summary", rs.getString("summary"));
            // 种子数据中的文章段落用换行分隔，这里拆成数组返回给 App。
            String content = rs.getString("content");
            List<String> paragraphs = content == null ? List.of()
                    : Arrays.stream(content.split("\\r?\\n")).map(String::trim).filter(s -> !s.isEmpty()).toList();
            m.put("content", paragraphs);
            m.put("author", rs.getString("author_name"));
            m.put("date", rs.getString("date_str"));
            m.put("views", rs.getInt("views"));
            return m;
        }, args.toArray());
    }

    // --------------------------------------------------------------- 拜访签到

    public List<Map<String, Object>> nearbyCustomers(double latitude, double longitude) {
        List<Map<String, Object>> rows = jdbc.query(
                "SELECT id, name, address, latitude, longitude FROM customer WHERE latitude IS NOT NULL AND longitude IS NOT NULL",
                (rs, i) -> {
                    double lat = rs.getDouble("latitude");
                    double lng = rs.getDouble("longitude");
                    double distance = haversine(latitude, longitude, lat, lng);
                    if (distance > 500) {
                        return null;
                    }
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("name", rs.getString("name"));
                    m.put("address", firstNonNull(rs.getString("address"), ""));
                    m.put("distance", (int) Math.round(distance));
                    m.put("latitude", lat);
                    m.put("longitude", lng);
                    return m;
                });
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            if (row != null) {
                result.add(row);
            }
        }
        result.sort((a, b) -> Integer.compare((Integer) a.get("distance"), (Integer) b.get("distance")));
        return result;
    }

    public List<Map<String, Object>> todayCheckins(Long userId) {
        return jdbc.query(
                "SELECT customer_id, DATE_FORMAT(checkin_time, '%H:%i') AS time_str FROM visit_checkin "
                        + "WHERE user_id = ? AND DATE(checkin_time) = CURDATE() ORDER BY id DESC",
                (rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("customerId", rs.getLong("customer_id"));
                    m.put("time", rs.getString("time_str"));
                    return m;
                }, userId);
    }

    public Map<String, Object> createCheckin(Long userId, Map<String, Object> body) {
        Long customerId = longOrNull(body.get("customerId"));
        if (customerId == null) {
            throw badRequest("缺少客户");
        }
        List<Map<String, Object>> customers = jdbc.query(
                "SELECT address, latitude, longitude FROM customer WHERE id = ?",
                (rs, i) -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("address", rs.getString("address"));
                    m.put("latitude", rs.getObject("latitude") == null ? null : rs.getDouble("latitude"));
                    m.put("longitude", rs.getObject("longitude") == null ? null : rs.getDouble("longitude"));
                    return m;
                }, customerId);
        if (customers.isEmpty()) {
            throw badRequest("客户不存在");
        }
        Map<String, Object> customer = customers.get(0);
        Double latitude = doubleOrNull(body.get("latitude"));
        Double longitude = doubleOrNull(body.get("longitude"));
        if (latitude == null) {
            latitude = (Double) customer.get("latitude");
        }
        if (longitude == null) {
            longitude = (Double) customer.get("longitude");
        }
        Integer distanceM = body.get("distanceM") instanceof Number n ? n.intValue() : null;
        if (distanceM == null && latitude != null && longitude != null && customer.get("latitude") != null && customer.get("longitude") != null) {
            distanceM = (int) Math.round(haversine(latitude, longitude, (Double) customer.get("latitude"), (Double) customer.get("longitude")));
        }
        LocalDateTime now = LocalDateTime.now();
        SimpleJdbcInsert insert = new SimpleJdbcInsert(jdbc).withTableName("visit_checkin").usingGeneratedKeyColumns("id");
        Map<String, Object> params = new HashMap<>();
        params.put("customer_id", customerId);
        params.put("visit_plan_id", longOrNull(body.get("visitPlanId")));
        params.put("user_id", userId);
        params.put("checkin_time", now);
        params.put("latitude", latitude == null ? null : BigDecimal.valueOf(latitude));
        params.put("longitude", longitude == null ? null : BigDecimal.valueOf(longitude));
        params.put("address", firstNonNull(text(body.get("address")), (String) customer.get("address")));
        params.put("distance_m", distanceM);
        params.put("photo_url", text(body.get("photoUrl")));
        params.put("created_at", now);
        insert.executeAndReturnKey(params);

        // 签到成功后自动完成相关计划：优先完成显式关联的计划，
        // 否则把当前登录人当天该客户所有“未开始”的计划标记为已完成。
        Long visitPlanId = longOrNull(body.get("visitPlanId"));
        if (visitPlanId != null) {
            jdbc.update("UPDATE visit_plan SET status = '已完成', updated_at = ? WHERE id = ? AND customer_id = ?",
                    now, visitPlanId, customerId);
        } else {
            jdbc.update("UPDATE visit_plan SET status = '已完成', updated_at = ? "
                            + "WHERE customer_id = ? AND visitor_user_id = ? AND visit_date = CURDATE() AND status = '未开始'",
                    now, customerId, userId);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("customerId", customerId);
        result.put("time", now.format(TIME_HM));
        result.put("photoUrl", params.get("photo_url"));
        return result;
    }

    // ---------------------------------------------------------------- 工具方法

    private Map<String, Object> toCustomer(ResultSet rs) throws SQLException {
        long id = rs.getLong("id");
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("name", rs.getString("name"));
        m.put("type", rs.getString("customer_type"));
        m.put("ribbon", rs.getString("ribbon"));
        m.put("tags", tagsFor(id));
        m.put("contactName", rs.getString("contact_name"));
        m.put("contactTitle", rs.getString("contact_title"));
        m.put("phone", rs.getString("phone"));
        m.put("address", rs.getString("address"));
        m.put("industry", rs.getString("industry"));
        m.put("source", rs.getString("source"));
        m.put("owner", rs.getString("owner_name"));
        m.put("createdAt", rs.getString("created_date"));
        m.put("remark", rs.getString("remark"));
        m.put("latitude", rs.getObject("latitude"));
        m.put("longitude", rs.getObject("longitude"));
        m.put("level", rs.getObject("level"));
        m.put("starRating", rs.getObject("star_rating"));
        m.put("blacklisted", rs.getBoolean("blacklisted"));
        return m;
    }

    private List<Map<String, Object>> tagsFor(long customerId) {
        return jdbc.query("SELECT id, tag_code, tag_label, tone FROM customer_tag WHERE customer_id = ? ORDER BY id ASC",
                (rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("code", rs.getString("tag_code"));
                    m.put("label", rs.getString("tag_label"));
                    m.put("tone", rs.getString("tone"));
                    return m;
                }, customerId);
    }

    private void addTag(long customerId, String code, String label, String tone, LocalDateTime now) {
        SimpleJdbcInsert insert = new SimpleJdbcInsert(jdbc).withTableName("customer_tag").usingGeneratedKeyColumns("id");
        Map<String, Object> p = new HashMap<>();
        p.put("customer_id", customerId);
        p.put("tag_code", code);
        p.put("tag_label", label);
        p.put("tone", tone);
        p.put("created_at", now);
        insert.executeAndReturnKey(p);
    }

    private String displayName(Long userId) {
        return userRepository.findById(userId).map(AppUser::getDisplayName).orElse("未知用户");
    }

    private static ApiException badRequest(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", message);
    }

    private static String text(Object value) {
        if (value == null) {
            return null;
        }
        String s = String.valueOf(value).trim();
        return s.isEmpty() ? null : s;
    }

    private static String firstNonNull(String a, String b) {
        return a != null ? a : b;
    }

    private static Long longOrNull(Object value) {
        if (value instanceof Number n) {
            return n.longValue();
        }
        String s = text(value);
        if (s == null) {
            return null;
        }
        try {
            return Long.valueOf(s);
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private static Double doubleOrNull(Object value) {
        if (value instanceof Number n) {
            return n.doubleValue();
        }
        String s = text(value);
        if (s == null) {
            return null;
        }
        try {
            return Double.valueOf(s);
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private static BigDecimal decimalOrNull(Object value) {
        Double d = doubleOrNull(value);
        return d == null ? null : BigDecimal.valueOf(d);
    }

    private static LocalDate parseDate(String value, boolean allowTodayDefault) {
        if (value == null || value.isBlank()) {
            if (allowTodayDefault) {
                return LocalDate.now();
            }
            throw badRequest("日期不能为空");
        }
        String normalized = value.trim().replace('/', '-');
        try {
            return LocalDate.parse(normalized);
        } catch (DateTimeParseException ex) {
            throw badRequest("日期格式不正确，应为 yyyy-MM-dd");
        }
    }

    private static LocalDateTime parseDateTime(String value, String errorMessage) {
        if (value == null || value.isBlank()) {
            throw badRequest(errorMessage);
        }
        String normalized = value.trim().replace('/', '-').replace('T', ' ');
        if (normalized.length() == 16) {
            normalized = normalized + ":00";
        }
        try {
            return LocalDateTime.parse(normalized, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        } catch (DateTimeParseException ex) {
            throw badRequest(errorMessage);
        }
    }

    private static double haversine(double lat1, double lng1, double lat2, double lng2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    public double nearbyLat() {
        return NEARBY_LAT;
    }

    public double nearbyLng() {
        return NEARBY_LNG;
    }

    public String formatNumber(double value) {
        return new DecimalFormat("0").format(value);
    }
}
