# @laso/readings — luận giải

Mỗi hệ thống có một file `data/<system>.json`. Mỗi mục:

```json
{
  "id": "tuvi.star.tu_vi.menh",
  "key": "tuvi.star.tu_vi.menh",
  "system": "tuvi",
  "school": "Tử Vi Đẩu Số, trường phái Việt Nam",
  "title": "Tử Vi tại cung Mệnh",
  "summary": "1–2 câu.",
  "detail": "1–3 đoạn.",
  "tone": "neutral | supportive | challenge",
  "labels": ["leader", "responsible"],
  "source": "Sách / trường phái tham khảo",
  "license_note": "Viết mới cho NurtuRealm, giấy phép CC BY-NC 4.0",
  "status": "draft | reviewed"
}
```

## Khoá và thứ tự tra

Luật trong `src/rules.ts` sinh khoá từ kết quả engine, ví dụ `tuvi.star.that_sat.quan_loc.ham`. Thứ tự tra:

1. khoá đầy đủ → `tuvi.star.that_sat.quan_loc` → `tuvi.star.that_sat`
2. rồi `…._fallback` từ dài đến ngắn → `tuvi._fallback`

Vì vậy viết một mục chung (`tuvi.star.that_sat`) là đủ; thêm mục cụ thể hơn khi có nội dung riêng cho cung hoặc độ sáng.

Văn bản có thể dùng biến `{value}`, `{label}`, `{palace}`, `{star}`, `{planet}`, `{year}`, `{elements}` (tuỳ loại khoá, xem `rules.ts`).

## Nhãn (labels)

Chỉ dùng nhãn trong `LABELS` (`src/schema.ts`). Trang “Góc nhìn kết hợp” coi một nhãn là **cùng hướng** khi ≥ 3 hệ thống có nó trong cùng một chủ đề, và **khác nhau** khi hai nhãn trong `OPPOSITES` cùng xuất hiện. Không có điểm số.

## Quy tắc nội dung (bắt buộc)

- Viết mới hoặc diễn đạt lại; không chép sách còn bản quyền. Cổ thư được trích dẫn có ghi nguồn.
- Không nói về cái chết, tuổi thọ, bệnh nặng, tai nạn, “năm hạn”; không khuyên tài chính, y tế, pháp lý, chia tay/kết hôn; không bán “giải hạn”; không dùng “%”.
- Diễn đạt yếu tố khó như xu hướng hoặc bài học, không như định mệnh.

`npm run kb:coverage` kiểm tra: mọi khoá engine có thể sinh đều có mục hoặc fallback, không có khoá viết sai, và không có từ ngữ vi phạm các quy tắc trên.
