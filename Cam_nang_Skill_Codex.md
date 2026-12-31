# Cẩm nang cài đặt và sử dụng Skill Codex

Nguyễn Quang Duy – Windows PowerShell – Cập nhật: 31/12/2026

Tài liệu tra cứu cho dự án React, backend, database và ứng dụng di động. Các lệnh bên dưới là bộ đã đề xuất, không phải biên bản xác nhận cài thành công trên máy.

## 1. Chuẩn bị và chọn phạm vi cài

```powershell
node -v
npm -v
git --version
codex --version
```

Skills CLI hiện yêu cầu Node.js từ 22.20 trở lên. Nếu dùng cùng tài khoản Windows và Codex local, skill cài global dùng được ở các dự án mới; không cần cài lại. Muốn cài riêng dự án, mở PowerShell tại thư mục gốc dự án và dùng -p thay cho -g.

```powershell
npx skills@latest add anthropics/skills --skill frontend-design -p -a codex -y
```

Thư mục global: $HOME\.agents\skills. Thư mục dự án: .agents\skills. Cấu hình này không tự đồng bộ lên Codex Cloud. -a codex chọn Codex; -y bỏ xác nhận. Bỏ -y nếu muốn xem lựa chọn trước khi cài.

[Tài liệu Skills CLI (Vercel)](https://github.com/vercel-labs/skills)

## 2. Cài đặt Frontend và UI/UX

```powershell
npx skills@latest add anthropics/skills --skill frontend-design -g -a codex -y
npx skills@latest add shadcn-ui/ui --skill shadcn -g -a codex -y
npx skills@latest add vercel-labs/agent-skills --skill vercel-react-best-practices vercel-composition-patterns web-design-guidelines vercel-react-native-skills -g -a codex -y
npx skills@latest add vercel/components.build --skill building-components -g -a codex -y
```

[Anthropic Skills](https://github.com/anthropics/skills)

[shadcn/ui Skills](https://ui.shadcn.com/docs/skills)

[Vercel Agent Skills](https://vercel.com/docs/agent-resources/skills)

## 3. Cài bộ Arc UI

Trong dự án frontend đã cấu hình shadcn/ui, chạy lệnh tải bộ Arc. Lệnh có thể ghi file vào dự án; kiểm tra git diff trước khi giữ thay đổi. Nếu chưa cấu hình shadcn, chỉ chạy init khi dự án phù hợp.

```powershell
npx shadcn@latest init
npx shadcn@latest add https://uiarc.dev/r/arc-skill.json
```

Arc mặc định đặt skill vào .claude/skills/arc. Để dùng cho Codex trên cùng máy, sao chép thư mục vào vị trí global (chỉ chạy khi chưa có thư mục arc đích).

```powershell
New-Item -ItemType Directory -Force "$HOME\.agents\skills" | Out-Null
Copy-Item ".claude\skills\arc" "$HOME\.agents\skills" -Recurse
```

Nếu đã có skill Arc, so sánh phiên bản trước khi ghi đè. Nếu chỉ dùng cho dự án hiện tại, thay đường dẫn đích bằng .agents\skills và tạo thư mục đó. Kiểm tra tên thật trong SKILL.md để gọi bằng dấu $.

[Arc UI – tài liệu AI, Skill và MCP](https://uiarc.dev/docs/ai)

## 4. Cài Backend và Database

```powershell
npx skills@latest add supabase/agent-skills --skill supabase supabase-postgres-best-practices -g -a codex -y
npx skills@latest add mongodb/agent-skills --list
npx skills@latest add mongodb/agent-skills --skill "*" -g -a codex -y
```

MongoDB dùng wildcard (*) để chọn các skill được phát hiện trong kho. Xem tên và số lượng thực tế bằng --list; một số skill cần MongoDB MCP đã kết nối. Không cấp quyền database production nếu chỉ cần kiểm thử.

[Supabase Agent Skills](https://github.com/supabase/agent-skills)

[MongoDB Agent Skills](https://www.mongodb.com/docs/agent-skills/)

## 5. Cài kiểm thử giao diện

```powershell
npm install -g @playwright/cli@latest
playwright-cli install --skills=agents --global
```

Dùng Playwright để tự động kiểm tra website. Có thể cần cài trình duyệt hoặc dependency theo hướng dẫn của CLI.

[Microsoft Playwright CLI](https://github.com/microsoft/playwright-cli)

## 6. Cài quy trình lập trình và sửa lỗi

```powershell
npx skills@latest add obra/superpowers --skill systematic-debugging test-driven-development writing-plans verification-before-completion requesting-code-review receiving-code-review -g -a codex -y
```

[Superpowers – danh mục Skill](https://github.com/obra/superpowers)

## 7. Kết nối MCP cho Codex

MCP không phải skill. Chạy trên máy có Codex CLI; Arc có thể yêu cầu đăng nhập OAuth. shadcn MCP đọc registry từ components.json của dự án.

```powershell
codex mcp add arc --url https://uiarc.dev/api/mcp
codex mcp add shadcn -- npx -y shadcn@latest mcp
codex mcp add openaiDeveloperDocs --url https://developers.openai.com/mcp
codex mcp list
```

[shadcn MCP](https://ui.shadcn.com/docs/mcp)

[OpenAI Docs MCP](https://developers.openai.com/learn/docs-mcp)

## 8. Kiểm tra, cập nhật và gỡ skill

```powershell
npx skills@latest list -g
npx skills@latest list
npx skills@latest check
npx skills@latest update -g -y
npx skills@latest remove -g frontend-design
```

Lệnh remove chỉ là ví dụ gỡ một skill; không chạy nếu muốn giữ. Kiểm tra thêm các skill được sao chép thủ công như Arc và Playwright bằng:

```powershell
Get-ChildItem "$HOME\.agents\skills" -Directory
Get-Content "$HOME\.agents\skills\arc\SKILL.md"
```

Sau khi cài, khởi động lại Codex hoặc mở phiên mới. Với skill lấy thủ công, cập nhật theo nguồn gốc thay vì trông chờ toàn bộ vào Skills CLI. Không gửi token hoặc mật khẩu vào prompt.

## 9. Thư viện UI theo từng dự án

Skill không tự cài thư viện vào ứng dụng. Chỉ chạy các lệnh dưới đây trong frontend nếu dự án thật sự cần, tương thích với kiến trúc hiện tại.

```powershell
npx shadcn@latest add button dialog card
npx shadcn@latest add https://uiarc.dev/r/button.json
npm install motion lucide-react recharts
```

## 10. Danh sách Skill và cách ứng dụng

Dùng dấu $ trong prompt của Codex để gọi tên skill. Nếu tên không xuất hiện, kiểm tra metadata name trong SKILL.md hoặc danh sách cài đặt trước khi gọi.

| Skill / cách gọi | Tác dụng | Áp dụng khi |
| --- | --- | --- |
| $frontend-design | Chọn hướng thiết kế, bố cục, màu sắc và typography. | Giao diện mới; redesign trang chat, login. |
| $shadcn | Tìm, cài và kết hợp component theo cấu hình dự án. | Form, dialog, sidebar, bảng và menu. |
| $arc (nếu name là arc) | Thiết kế, chọn component và dùng hiệu ứng Arc UI. | Dashboard, form, giao diện tương tác. |
| $vercel-react-best-practices | Tối ưu render, dữ liệu và hiệu năng React. | React/Vite/Next.js chậm hoặc code cần tối ưu. |
| $vercel-composition-patterns | Thiết kế API component, giảm prop phức tạp. | Refactor và tái sử dụng component. |
| $web-design-guidelines | Rà soát UX, accessibility và UI. | Sau khi hoàn thành giao diện. |
| $vercel-react-native-skills | Hướng dẫn kiến trúc, hiệu năng và danh sách React Native. | App React Native; không bắt buộc cho Capacitor. |
| $building-components | Tạo component dễ mở rộng, có theming và hỗ trợ tương tác. | Xây dựng design system, UI dùng chung. |
| $playwright-cli | Kiểm thử bằng trình duyệt, chụp màn hình và kiểm tra flow. | Kiểm thử login, chat, chuyển trang. |
| $write-clear-strict | Áp dụng quy tắc viết đã tạo trước đây. | README, báo cáo, tài liệu kỹ thuật. |

Skill write-clear-strict là skill riêng đã có trong tài khoản trước đó; không nằm trong lệnh cài bộ công khai.

## 11. Skill Database và quy trình phát triển

| Skill / cách gọi | Tác dụng | Áp dụng khi |
| --- | --- | --- |
| $supabase | Auth, Realtime, Storage, Edge Functions và database Supabase. | Khi dự án dùng Supabase. |
| $supabase-postgres-best-practices | Schema, index, query, connection pool, RLS. | Thiết kế hoặc tối ưu PostgreSQL. |
| $writing-plans | Lập kế hoạch triển khai theo nhiệm vụ, file và tiêu chí. | Trước khi code chức năng mới. |
| $systematic-debugging | Tìm nguyên nhân gốc rồi mới sửa. | Build fail, lỗi API, lỗi logic. |
| $test-driven-development | Viết test trước, triển khai và refactor. | Backend, business logic, xử lý cạnh tranh. |
| $verification-before-completion | Chạy kiểm chứng và kiểm tra kết quả trước khi báo xong. | Trước khi nghiệm thu. |
| $requesting-code-review | Tổ chức bước review và tìm rủi ro. | Trước khi commit hoặc PR. |
| $receiving-code-review | Đánh giá góp ý rồi chỉnh sửa có kiểm chứng. | Sau khi nhận review từ người khác. |

### MongoDB: các nhóm skill được công bố

Các tên dưới đây là nhóm chức năng theo tài liệu MongoDB; dùng lệnh --list ở mục 4 để tra tên skill chính xác theo phiên bản đang cài. Hai tên cụ thể đã được ghi trong tài liệu mã nguồn là mongodb-natural-language-querying và mongodb-query-optimizer.

| Nhóm chức năng | Tác dụng |
| --- | --- |
| Entry Point / MCP Setup | Chọn skill phù hợp, cấu hình kết nối MCP. |
| Connection / Schema Design | Pool, timeout, schema, validation. |
| Natural Language Querying | Tạo find và aggregation chỉ đọc. |
| Query Optimizer | Phân tích index, truy vấn chậm. |
| Atlas Stream Processing | Xử lý dữ liệu dạng luồng và sự kiện. |
| Queryable Encryption / Search & AI | Ước lượng chi phí lưu trữ mã hóa; tìm kiếm và đề xuất. |

## 12. Các tài liệu đi kèm Arc Skill

Đây là các file hướng dẫn trong cùng bộ Arc, không phải 13 skill riêng biệt. Codex dùng chúng khi cần.

| Tên file | Nội dung |
| --- | --- |
| SKILL.md | Điểm bắt đầu, quy trình và nguyên tắc. |
| INSTRUCTIONS.md | Quy tắc ngắn cho AGENTS.md hoặc công cụ AI. |
| design.md | Màu sắc, font, khoảng cách, icon, bề mặt. |
| components.md | Chọn component hoặc block đúng chức năng. |
| composition.md | Bố cục trang, dashboard, trạng thái giao diện. |
| motion.md | Animation, chuyển động và reduced motion. |
| responsive.md | Kiểm tra chiều rộng, tràn nội dung và cảm ứng. |
| accessibility.md | Bàn phím, ngữ nghĩa và khả năng tiếp cận. |
| copy.md | Nội dung nút bấm, nhãn và thông báo. |
| checklist.md | Kiểm tra trước khi hoàn thành UI. |
| example-settings.md | Ví dụ trang cài đặt. |
| example-pricing.md | Ví dụ trang bảng giá. |
| example-dashboard.md | Ví dụ dashboard và biểu đồ. |

## 13. MCP: cách dùng và phạm vi

| Tên MCP | Công dụng |
| --- | --- |
| Arc MCP | Tìm component, tài liệu, lệnh cài Arc và skill. |
| shadcn MCP | Tìm và cài component từ registry đã cấu hình. |
| openaiDeveloperDocs | Tra cứu tài liệu OpenAI; không gọi API thay bạn. |

## 14. Prompt mẫu theo giai đoạn dự án

### Lập kế hoạch

```powershell
$writing-plans Phân tích chức năng gửi tin nhắn, xác định file cần sửa, tiêu chí nghiệm thu và test. Chưa triển khai code.
```

### Thiết kế và triển khai Frontend

```powershell
$frontend-design $shadcn Thiết kế lại trang chat responsive. Giữ chức năng hiện có; ưu tiên component phù hợp, không thêm thư viện nếu không cần.
```

### Backend và Database

```powershell
$supabase-postgres-best-practices Thiết kế schema cho user, conversation và message; đề xuất quan hệ, index và migration. Khi hoàn chỉnh, xuất schema và ERD.
```

Nếu dùng MongoDB thay PostgreSQL, yêu cầu MongoDB schema design; không áp dụng máy móc quy tắc SQL vào collection.

### Xử lý lỗi

```powershell
$systematic-debugging Xác định nguyên nhân lỗi build. Chỉ sửa phần liên quan, chạy lại build và báo rõ vị trí lỗi cùng kết quả.
```

### Kiểm thử và nghiệm thu

```powershell
$playwright-cli $web-design-guidelines Kiểm thử đăng nhập và gửi tin nhắn; kiểm tra lỗi responsive ở điện thoại và desktop.
$verification-before-completion Chạy test và build. Báo kết quả thật, lỗi còn lại và không tự push Git.
```

### Gọi MCP hoặc để Codex tự chọn

```powershell
Sử dụng Arc MCP để tìm component phù hợp cho trang chat. Đọc tài liệu trước khi cài.
Hãy tự chọn các skill phù hợp với nhiệm vụ và chỉ dùng khi thực sự cần.
```

Cài thêm skill không bảo đảm code đúng. Dùng đúng skill theo tác vụ; không gọi tất cả cùng lúc. Kiểm tra output của lệnh, phiên bản và các quyền trước khi cho AI chạy lệnh hoặc thay đổi dữ liệu.
