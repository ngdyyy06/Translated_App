# Báo cáo nghiệm thu hợp đồng API/realtime — Prompt 03

Ngày chốt: 31/12/2026. Trạng thái: **DONE_VERIFIED (tài liệu và kiểm thử hợp đồng local)**.

## Kết quả

- [HTTP API v1](../docs/API_CONTRACT.md): 50 route nghiệp vụ thiết kế, DTO, mã lỗi, auth/phiên, hồ sơ/ngôn ngữ, follow/block/tin chờ, chat/phân trang/gửi chống trùng, translation job, ảnh riêng tư, receipt và thao tác dự kiến trước phát hành.
- [Realtime v1](../docs/REALTIME_CONTRACT.md): 7 event nghiệp vụ, scope quyền/phân quyền, outbox, version, dedup, reconnect và cursor.
- Shared TypeScript DTO, 18 ví dụ JSON giả đồng bộ tài liệu, kiểm tra compile-time cả DTO sai, semantic fixture/schema constraints, version, pagination, snapshot, receipt và lỗi. Không thêm dependency, route/gateway runtime hoặc migration.

## Nghiệm thu

| Kiểm tra | Kết quả |
|---|---|
| npm run test:contracts (typecheck + hợp đồng) | 11/11 PASS, exit 0 |
| npm run db:test (hồi quy database PostgreSQL thật) | 13/13 PASS |
| npm run verify:local (build, unit, HTTP e2e) | PASS; 28/28 unit, 2/2 e2e |

Bộ test hợp đồng đối chiếu ví dụ và ràng buộc SQL hiện có; không gọi API nghiệp vụ chưa được cài. Các bài DB/HTTP e2e hồi quy chứng minh phần đã có ở 01–02, không chứng minh auth/chat/Socket.IO runtime. Database test được tạo/dọn riêng, cluster dừng sạch.

## Quyết định và phụ thuộc

Các proposal sản phẩm vẫn để mở. Đã chọn cách biểu diễn UUID, bigint decimal string, HTTP v1, envelope và projection DTO. GAP: chưa có cột messageVersion, durable feed/cursor scope account và phiên bản payload/đích outbox; bổ sung ở 09–10, dùng version ở 11/19. Auth challenge/refresh phụ thuộc provider 05–06; hide per-message/retention phụ thuộc 19–21. Không tự thêm schema hoặc chính sách ở 03.

Dừng ở Prompt 03. Schema.sql/ERD bàn giao khi toàn dự án hoàn chỉnh; người dùng tự commit/push.
