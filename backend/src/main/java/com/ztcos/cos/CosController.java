package com.ztcos.cos;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** 移动端首页工作台及销售工具的 REST 接口（全部需要 Bearer Token）。 */
@RestController
@RequestMapping("/api")
public class CosController {

    private final CosService cosService;

    public CosController(CosService cosService) {
        this.cosService = cosService;
    }

    private static Long uid(Authentication authentication) {
        return (Long) authentication.getPrincipal();
    }

    /** 首页工作台：周历蓝点、选中日期的拜访计划和未完成提醒数量。 */
    @GetMapping("/home")
    public Map<String, Object> home(
            Authentication auth,
            @RequestParam(required = false) String weekStart,
            @RequestParam(required = false) String date) {
        return cosService.home(uid(auth), weekStart, date);
    }

    /** 客户列表，可按客户类型（线索/潜在客户/签约客户/成交客户）和关键词筛选。 */
    @GetMapping("/customers")
    public List<Map<String, Object>> customers(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String q) {
        return cosService.listCustomers(type, q);
    }

    @GetMapping("/customers/{id}")
    public Map<String, Object> customerDetail(@PathVariable Long id) {
        return cosService.getCustomerDetail(id);
    }

    @PostMapping("/customers")
    public Map<String, Object> createCustomer(Authentication auth, @RequestBody Map<String, Object> body) {
        return cosService.createCustomer(uid(auth), body);
    }

    /** 编辑客户基本信息、客户阶段、商机徽标或负责人；1档/1星/黑名单仅后台维护。 */
    @PatchMapping("/customers/{id}")
    public Map<String, Object> updateCustomer(
            Authentication auth, @PathVariable Long id, @RequestBody Map<String, Object> body) {
        return cosService.updateCustomer(uid(auth), id, body);
    }

    /** 返回用于定位该客户或进入其签到页的二维码内容。 */
    @GetMapping("/customers/{id}/qrcode")
    public Map<String, Object> customerQr(@PathVariable Long id) {
        return cosService.customerQr(id);
    }

    @PostMapping("/customers/{id}/tags")
    public Map<String, Object> addTag(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return cosService.addCustomerTag(id, body);
    }

    @DeleteMapping("/customers/{id}/tags/{tagId}")
    public Map<String, Object> deleteTag(@PathVariable Long id, @PathVariable Long tagId) {
        return cosService.deleteCustomerTag(id, tagId);
    }

    @PostMapping("/customers/{id}/contacts")
    public Map<String, Object> addContact(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return cosService.addContact(id, body);
    }

    @PatchMapping("/customers/{id}/contacts/{contactId}")
    public Map<String, Object> updateContact(
            @PathVariable Long id, @PathVariable Long contactId, @RequestBody Map<String, Object> body) {
        return cosService.updateContact(id, contactId, body);
    }

    @DeleteMapping("/customers/{id}/contacts/{contactId}")
    public Map<String, Object> deleteContact(@PathVariable Long id, @PathVariable Long contactId) {
        return cosService.deleteContact(id, contactId);
    }

    /** 可用账号列表，供客户编辑页“转移负责人”选择使用。 */
    @GetMapping("/users")
    public List<Map<String, Object>> users() {
        return cosService.listUsers();
    }

    @GetMapping("/contacts")
    public List<Map<String, Object>> contacts(@RequestParam(required = false) String q) {
        return cosService.listContacts(q);
    }

    @GetMapping("/visit-plans")
    public List<Map<String, Object>> visitPlans() {
        return cosService.listPlans();
    }

    @PostMapping("/visit-plans")
    public Map<String, Object> createVisitPlan(Authentication auth, @RequestBody Map<String, Object> body) {
        return cosService.createPlan(uid(auth), body);
    }

    @PatchMapping("/visit-plans/{id}")
    public Map<String, Object> updateVisitPlan(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return cosService.updatePlan(id, body);
    }

    @PatchMapping("/visit-plans/{id}/cancel")
    public Map<String, Object> cancelVisitPlan(@PathVariable Long id) {
        return cosService.cancelPlan(id);
    }

    @PostMapping("/follow-ups")
    public Map<String, Object> createFollowUp(Authentication auth, @RequestBody Map<String, Object> body) {
        return cosService.createFollowUp(uid(auth), body);
    }

    @GetMapping("/reminders")
    public List<Map<String, Object>> reminders(Authentication auth) {
        return cosService.listReminders(uid(auth));
    }

    @PatchMapping("/reminders/{id}/done")
    public Map<String, Object> toggleReminder(
            Authentication auth, @PathVariable Long id, @RequestBody Map<String, Object> body) {
        boolean done = Boolean.TRUE.equals(body.get("done"));
        return cosService.toggleReminder(uid(auth), id, done);
    }

    @PostMapping("/reminders")
    public Map<String, Object> createReminder(Authentication auth, @RequestBody Map<String, Object> body) {
        return cosService.createReminder(uid(auth), body);
    }

    @GetMapping("/notifications")
    public List<Map<String, Object>> notifications(Authentication auth) {
        return cosService.listNotifications(uid(auth));
    }

    @PatchMapping("/notifications/{id}/read")
    public Map<String, Object> markNotificationRead(
            Authentication auth, @PathVariable Long id, @RequestBody Map<String, Object> body) {
        boolean read = !body.containsKey("read") || Boolean.TRUE.equals(body.get("read"));
        return cosService.markNotificationRead(uid(auth), id, read);
    }

    @PatchMapping("/notifications/read-all")
    public Map<String, Object> markAllNotificationsRead(Authentication auth) {
        return cosService.markAllNotificationsRead(uid(auth));
    }

    @GetMapping("/knowledge/articles")
    public List<Map<String, Object>> articles(@RequestParam(required = false) String category) {
        return cosService.listArticles(category);
    }

    @PostMapping("/knowledge/articles/{id}/view")
    public Map<String, Object> viewArticle(@PathVariable Long id) {
        return cosService.incrementArticleViews(id);
    }

    @GetMapping("/checkin/nearby")
    public List<Map<String, Object>> nearby(
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude) {
        double lat = latitude == null ? cosService.nearbyLat() : latitude;
        double lng = longitude == null ? cosService.nearbyLng() : longitude;
        return cosService.nearbyCustomers(lat, lng);
    }

    @GetMapping("/checkin/today")
    public List<Map<String, Object>> todayCheckins(Authentication auth) {
        return cosService.todayCheckins(uid(auth));
    }

    @PostMapping("/checkin")
    public Map<String, Object> checkin(Authentication auth, @RequestBody Map<String, Object> body) {
        return cosService.createCheckin(uid(auth), body);
    }
}
