# Kiểm kê skill Codex

Đối chiếu theo `../Cam_nang_Skill_Codex.md`, chuyển từ `D:\Users\ADMIN\Documents\Cam_nang_Skill_Codex.docx`. Thư mục thực tế: `C:\Users\ADMIN\.agents\skills`; đường dẫn `C:\Users\ADMIN.agents\skills` không tồn tại.

## Kết quả

- Có 51 thư mục skill; 51/51 có SKILL.md không rỗng, tên metadata khớp thư mục và có mô tả. Skills CLI nhận đủ 51 skill global và liệt kê Codex trong các agent sử dụng.
- Đủ 26/26 skill công khai nêu trong cẩm nang, gồm 9/9 skill của kho MongoDB được kiểm tra bằng lệnh --list. Arc có đủ 13 file hướng dẫn, tính là một skill.
- Thiếu write-clear-strict. Cẩm nang ghi đây là skill riêng, không nằm trong lệnh cài công khai và không cung cấp đường dẫn/kho nguồn. Chưa tìm thấy trong các thư mục skill global, skill Codex và nguồn skill local đã kiểm tra. Cần bản gốc hoặc nguồn cài; chưa cài hoặc tự tạo bản thay thế.
- Số cài bổ sung: 0; không có skill công khai còn thiếu. Không cài lại/cập nhật/gỡ skill đã có. Đối chiếu SHA-256 toàn bộ file trong thư mục skill trước/sau: không thay đổi.
- Phạm vi kiểm tra là cấu trúc, metadata, tài liệu và khả năng được CLI nhận diện; không xác nhận mọi script của từng skill hoặc kết nối MCP đã chạy được.
- Không thực hiện các ví dụ init frontend, đăng ký MCP, cài thư viện ứng dụng hoặc lệnh tạo .claude trong cẩm nang. Không commit/push và không thực hiện Prompt 04.

## Lệnh kiểm tra

```powershell
Get-ChildItem -LiteralPath 'C:\Users\ADMIN\.agents\skills' -Directory
npx --yes skills@latest list -g
npx --yes skills@latest add mongodb/agent-skills --list
```

Cả hai lệnh Skills CLI trả exit 0; lệnh MongoDB chỉ liệt kê, không cài. Kiểm tra SKILL.md, metadata và hash dùng PowerShell. Kết quả phản ánh lần đối chiếu này, không phải cam kết danh mục upstream không thay đổi về sau.

## Danh mục đã kiểm tra

| Skill | Có trong bộ công khai của cẩm nang | Kiểm tra cấu trúc/metadata |
| --- | --- | --- |
| `arc` | Có | PASS |
| `banner-design` | Ngoài bộ; giữ nguyên | PASS |
| `brand` | Ngoài bộ; giữ nguyên | PASS |
| `building-components` | Có | PASS |
| `codeart2d` | Ngoài bộ; giữ nguyên | PASS |
| `design` | Ngoài bộ; giữ nguyên | PASS |
| `design-system` | Ngoài bộ; giữ nguyên | PASS |
| `design-taste-frontend` | Ngoài bộ; giữ nguyên | PASS |
| `frontend-design` | Có | PASS |
| `generate2dmap` | Ngoài bộ; giữ nguyên | PASS |
| `generate2dmedia` | Ngoài bộ; giữ nguyên | PASS |
| `generate2dsprite` | Ngoài bộ; giữ nguyên | PASS |
| `mongodb` | Có | PASS |
| `mongodb-atlas-stream-processing` | Có | PASS |
| `mongodb-connection` | Có | PASS |
| `mongodb-mcp-setup` | Có | PASS |
| `mongodb-natural-language-querying` | Có | PASS |
| `mongodb-qe-size-estimation` | Có | PASS |
| `mongodb-query-optimizer` | Có | PASS |
| `mongodb-schema-design` | Có | PASS |
| `mongodb-search-and-ai` | Có | PASS |
| `pixellab` | Ngoài bộ; giữ nguyên | PASS |
| `playwright-cli` | Có | PASS |
| `receiving-code-review` | Có | PASS |
| `requesting-code-review` | Có | PASS |
| `scenario` | Ngoài bộ; giữ nguyên | PASS |
| `scenario-consistency` | Ngoài bộ; giữ nguyên | PASS |
| `scenario-game-assets` | Ngoài bộ; giữ nguyên | PASS |
| `scenario-identity-library` | Ngoài bộ; giữ nguyên | PASS |
| `scenario-image` | Ngoài bộ; giữ nguyên | PASS |
| `scenario-image-editing` | Ngoài bộ; giữ nguyên | PASS |
| `scenario-inspiration` | Ngoài bộ; giữ nguyên | PASS |
| `scenario-model-training` | Ngoài bộ; giữ nguyên | PASS |
| `scenario-multi-reference` | Ngoài bộ; giữ nguyên | PASS |
| `scenario-quality-gate` | Ngoài bộ; giữ nguyên | PASS |
| `scenario-sprite-animation` | Ngoài bộ; giữ nguyên | PASS |
| `shadcn` | Có | PASS |
| `slides` | Ngoài bộ; giữ nguyên | PASS |
| `supabase` | Có | PASS |
| `supabase-postgres-best-practices` | Có | PASS |
| `systematic-debugging` | Có | PASS |
| `test-driven-development` | Có | PASS |
| `ui-styling` | Ngoài bộ; giữ nguyên | PASS |
| `ui-ux-pro-max` | Ngoài bộ; giữ nguyên | PASS |
| `vercel-composition-patterns` | Có | PASS |
| `vercel-react-best-practices` | Có | PASS |
| `vercel-react-native-skills` | Có | PASS |
| `verification-before-completion` | Có | PASS |
| `video2dsprite` | Ngoài bộ; giữ nguyên | PASS |
| `web-design-guidelines` | Có | PASS |
| `writing-plans` | Có | PASS |
