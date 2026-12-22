# Hành trình của Đạt: Portfolio

Portfolio cá nhân của Lê Phạm Thành Đạt, dựng như một chuyến tàu đi qua 10 cảnh. Toàn bộ cảnh là tranh minh hoạ, chuyển động theo cuộn.

## Chạy

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173  (xem các ô tư liệu: /#slots)
npm test
```

## Thay tư liệu

Bỏ file vào `raw-assets/<thư mục>` (xem `raw-assets/CHECKLIST.md`), xuất bằng `npm run media:img` / `media:loop`, rồi sửa `src` của ô tương ứng trong `frontend/src/content/media.json`.

## Logo và icon

Logo vẽ trong `frontend/scripts/art/make-brand.mjs`. Sửa ở đó rồi chạy `node scripts/art/make-brand.mjs` để xuất lại favicon, icon điện thoại và logo. Ảnh hiện khi chia sẻ link: `node scripts/art/make-og.mjs`.
