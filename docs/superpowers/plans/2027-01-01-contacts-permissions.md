# Prompt 08 — Kết nối và quyền liên hệ

**Goal:** Search/public profile/follow/block/request API với policy PostgreSQL nhất quán, theo P01 vừa được người dùng xác nhận.

**Architecture:** Public projection + keyset cursor ký bằng jose, gắn actor/query. ContactPolicyService khóa advisory theo cặp UUID rồi khóa account SHARE, recheck session; tất cả mutation follow/block/request và reserve pending text dùng cùng transaction. Request mỗi chiều của cặp có một record bền vững; chỉ recipient quyết định. Không triển khai gửi tin/ảnh/realtime business.

**Tech Stack:** NestJS/TypeORM/PostgreSQL 18, jose hiện có; không dependency/Redis/queue mới.

**Spec:** Prompt 08, kế hoạch §4.2/6, API §3–4, P01 đã xác nhận trong lượt hiện tại.

## Ràng buộc

- Tối đa một tin chữ pending mỗi chiều, ảnh chỉ khi direct; accepted giữ sau unfollow. Decline chỉ recipient mở lại hoặc mutual consent.
- Block hai chiều ẩn discovery, ngăn follow/send/event; xóa follow hai chiều, hủy accepted grant; unblock không phục hồi hoặc reset quota. Không xóa messages/history.
- History/read/download policy cũ còn mở; không tự trả canReadHistory=true. Search chỉ username, không phone/identity.
- Không POST/send/history API 09, business socket 10, cloud image 17 hoặc Flutter. Thêm API khởi tạo request riêng của 08, không giả làm gửi tin thành công.
- DB test riêng, không migrate/seed DB phát triển, không commit/push (quyền Git lượt trước chỉ cho 05–07).

## Kiểm tra ưu tiên

1. Hai chiều block, actor/peer disabled/onboarding thiếu, self/ID/unknown query; không lộ phone/subject/private object key.
2. Cursor đúng actor/query/sort, tamper/cross account/cross endpoint/expired bị chặn; prefix literal và Unicode normalized đúng PostgreSQL.
3. Follow/block tranh chấp: trạng thái sau block commit không giữ follow/grant; unblock/replay không bypass quota/decline.
4. Request chỉ recipient accept/decline, không auto-direct theo client; pending counter rollback với lỗi lưu, đồng thời chỉ một slot.
5. Future HTTP/socket/upload/event sử dụng cùng locked policy; recheck session sau wait, block trước authorization phải deny; không tự xóa history hoặc tạo job dịch.

## Thực hiện trực tiếp

- [x] P01 được xác nhận; HTTP test đã fail trước implementation.
- [x] Policy/discovery/controller/cursor/follow/block và migration state/version; schema down/up bốn migration đạt.
- [x] Request open/list/decision, quota/event guard, concurrency/privacy và stale accept/event epoch đạt; transport 09/10/17 chưa thực hiện.
- [x] DTO/contracts/docs/report/status và build/unit/contracts/auth/db/verify:local đạt; không bắt đầu 09.
