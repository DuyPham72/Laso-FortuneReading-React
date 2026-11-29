/** "Cách đọc …" guides: plain-language keys to each chart, shown beside it (as the Tử Vi guide). */
export interface Guide { title: string; intro: string; terms: { term: string; plain: string }[] }

export const GUIDES: Record<'western' | 'bazi' | 'numerology' | 'matrix', Guide> = {
  western: {
    title: 'Cách đọc bản đồ sao',
    intro: 'Bản đồ sao là hình bầu trời lúc bạn sinh, nhìn từ nơi bạn sinh. Bấm một hành tinh trên vòng tròn hoặc trong bảng để xem luận giải và các góc chiếu của nó.',
    terms: [
      { term: 'Cung hoàng đạo', plain: 'Vòng ngoài cùng: 12 phần bằng nhau của bầu trời, mỗi phần 30°. Hành tinh nằm trong cung nào thì mang “phong cách” của cung đó.' },
      { term: 'Nguyên tố', plain: 'Màu của các cung: Lửa (nhiệt huyết), Đất (thực tế), Khí (giao tiếp, ý tưởng), Nước (cảm xúc). Mỗi nguyên tố có ba cung.' },
      { term: 'Hành tinh', plain: 'Mỗi chấm xanh là một hành tinh, mỗi hành tinh lo một mảng: Mặt Trời là con người cốt lõi, Mặt Trăng là cảm xúc, Sao Thủy là cách nghĩ và nói, Sao Kim là cách yêu thương, Sao Hỏa là cách hành động.' },
      { term: 'Cung Mọc (ASC)', plain: 'Cung đang mọc ở chân trời phía đông lúc bạn sinh: ấn tượng đầu tiên bạn tạo ra. Cần giờ sinh để tính. Thiên đỉnh (MC) là điểm cao nhất trên trời, gắn với sự nghiệp.' },
      { term: 'Nhà', plain: 'Các số 1–12 ở vòng trong: bầu trời chia theo giờ và nơi sinh thành 12 nhà, mỗi nhà một lĩnh vực sống. Ví dụ nhà 1 là bản thân, nhà 7 là các mối quan hệ, nhà 10 là sự nghiệp.' },
      { term: 'Góc chiếu', plain: 'Đường nối hai hành tinh khi chúng cách nhau một góc đặc biệt. Đường xanh lá (tam hợp, lục hợp): hai phần trong bạn dễ phối hợp. Đường cam (vuông góc, đối đỉnh): hai phần kéo nhau, cần học cách cân bằng.' },
      { term: 'Nghịch hành (℞)', plain: 'Hành tinh trông như đang đi lùi khi nhìn từ Trái Đất. Người xem thường đọc là năng lượng của hành tinh đó hướng vào trong nhiều hơn.' },
      { term: 'Hệ nhà', plain: 'Placidus, Whole Sign và Equal là ba cách chia nhà khác nhau. Đổi hệ nhà chỉ làm các nhà xê dịch, vị trí hành tinh trong cung giữ nguyên.' },
    ],
  },
  bazi: {
    title: 'Cách đọc lá số Bát Tự',
    intro: 'Bát Tự (Tứ Trụ) viết ngày giờ sinh thành tám chữ: bốn cột, mỗi cột hai chữ. Mọi thứ được đọc qua ngũ hành và quan hệ với Nhật chủ, tức chính bạn.',
    terms: [
      { term: 'Tứ trụ', plain: 'Bốn cột năm, tháng, ngày, giờ. Mỗi cột có một Thiên can ở trên và một Địa chi ở dưới. Không rõ giờ sinh thì chỉ có ba cột.' },
      { term: 'Thiên can, Địa chi', plain: 'Mười can (Giáp, Ất, Bính…) và mười hai chi (Tý, Sửu, Dần… tức 12 con giáp). Mỗi can, chi thuộc một hành và mang tính âm hoặc dương.' },
      { term: 'Nhật chủ', plain: 'Can của cột ngày, đại diện cho chính bạn. Các chữ còn lại được đọc theo cách chúng hỗ trợ hay thử thách Nhật chủ.' },
      { term: 'Ngũ hành', plain: 'Kim, Mộc, Thủy, Hỏa, Thổ. Vòng ngũ hành cho thấy mỗi hành nhiều hay ít trong lá số. Tương sinh: Mộc sinh Hỏa, Hỏa sinh Thổ, Thổ sinh Kim, Kim sinh Thủy, Thủy sinh Mộc. Tương khắc: Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim, Kim khắc Mộc.' },
      { term: 'Thập thần', plain: 'Tên gọi quan hệ giữa Nhật chủ và từng can khác, ghi ở hàng Thập thần: Tỷ Kiên (ngang hàng), Thực Thần (thể hiện), Chính Tài (thành quả), Chính Quan (khuôn phép), Chính Ấn (được nâng đỡ)…' },
      { term: 'Tàng can', plain: 'Mỗi địa chi chứa sẵn một đến ba can ẩn bên trong, ghi ở hàng Tàng can. Chúng cũng được tính khi đếm ngũ hành.' },
      { term: 'Hợp, xung, hình, hại, phá', plain: 'Quan hệ giữa các chữ trong bốn trụ. Hợp (ngũ hợp của can; lục hợp, tam hợp, tam hội của chi) là hai hay ba chữ gắn kết, có thể hóa thành một hành. Xung, hình, hại, phá là các chữ va chạm, làm nhau yếu đi. Phần “Hợp, xung trong lá số” ghi rõ từng cặp.' },
      { term: 'Trường sinh', plain: 'Mười hai trạng thái của Nhật chủ trên mỗi địa chi, như vòng đời: Trường sinh, Mộc dục, Quan đới, Lâm quan, Đế vượng (mạnh nhất), Suy, Bệnh, Tử, Mộ, Tuyệt, Thai, Dưỡng. Đây là tên gọi truyền thống chỉ độ mạnh yếu, không nói về sức khoẻ.' },
      { term: 'Không vong', plain: 'Hai địa chi bị “trống” theo trụ ngày. Trụ nào có chi rơi vào không vong thì được ghi nhỏ dưới chi đó; người xem coi sức của chữ ấy giảm bớt.' },
      { term: 'Nạp âm', plain: 'Tên hành riêng của từng cặp can chi, như “Lộ Bàng Thổ” (đất ven đường). Đây là cách gọi truyền thống, dùng để tham khảo thêm.' },
      { term: 'Vượng, nhược và hành gợi ý', plain: 'Nhật chủ vượng khi có nhiều hành cùng loại hoặc hành sinh cho nó, nhược khi có ít. Hành gợi ý là hành giúp lá số cân bằng hơn. Các trường phái chấm điểm khác nhau, nên đây chỉ là một cách nhìn.' },
      { term: 'Đại vận', plain: 'Dải dưới bốn cột: cứ mười năm một cột mới, cho biết bối cảnh của giai đoạn đó. Ô được đánh dấu là giai đoạn bạn đang ở.' },
    ],
  },
  numerology: {
    title: 'Cách đọc thần số học',
    intro: 'Thần số học đổi ngày sinh và họ tên thành các con số từ 1 đến 9, mỗi số một nét tính cách. Bấm một vòng số để xem luận giải của chỉ số đó.',
    terms: [
      { term: 'Đường đời', plain: 'Số ở giữa, cộng tất cả chữ số của ngày sinh. Đây là chỉ số chính: con đường và bài học lớn của bạn.' },
      { term: 'Sứ mệnh, Linh hồn, Nhân cách', plain: 'Ba số tính từ họ tên. Sứ mệnh từ mọi chữ cái: tài năng tự nhiên. Linh hồn từ các nguyên âm: điều bạn mong muốn bên trong. Nhân cách từ các phụ âm: ấn tượng người khác thấy ở bạn.' },
      { term: 'Ngày sinh, Thái độ, Trưởng thành', plain: 'Ngày sinh: điểm mạnh bẩm sinh. Thái độ (ngày cộng tháng): cách bạn phản ứng với tình huống mới. Trưởng thành (Đường đời cộng Sứ mệnh): hướng bạn phát triển về sau.' },
      { term: 'Năm cá nhân', plain: 'Năm nay nằm ở đâu trong chu kỳ chín năm của bạn: năm khởi đầu, năm vun đắp, năm gặt hái…' },
      { term: 'Số Master', plain: '11, 22 và 33 được giữ nguyên ở tổng cuối thay vì rút về một chữ số, ghi dạng 33/6. Người xem coi đây là phiên bản mạnh hơn của số gốc.' },
      { term: 'Số nợ nghiệp', plain: 'Khi một chỉ số đi qua 13, 14, 16 hoặc 19 trước khi rút gọn, Laso ghi dạng 13/4. Đây là bài học cần rèn thêm, không phải điều xấu.' },
      { term: 'Biểu đồ ngày sinh', plain: 'Lưới 3×3, mỗi chữ số trong ngày sinh được đặt vào ô của nó. Ô có số là điểm mạnh sẵn có; ô trống là số còn thiếu, tức điều bạn học dần.' },
      { term: 'Mũi tên', plain: 'Ba ô thẳng hàng trên lưới cùng có số (hoặc cùng trống) tạo thành một mũi tên. Mỗi mũi tên là một nét tính cách rõ nét.' },
    ],
  },
  matrix: {
    title: 'Cách đọc Ma Trận Định Mệnh',
    intro: 'Ma Trận Định Mệnh xếp các con số từ ngày sinh lên một hình bát giác. Mỗi số từ 1 đến 22 là một năng lượng, và vị trí của số trên hình cho biết năng lượng đó nói về mảng nào.',
    terms: [
      { term: '22 năng lượng', plain: 'Mỗi số từ 1 đến 22 ứng với một lá Ẩn Chính của bài Tarot, như 1 là Nhà Ảo Thuật, 3 là Nữ Hoàng. Tổng nào lớn hơn 22 được cộng các chữ số lại.' },
      { term: 'A, B, C, D', plain: 'Bốn góc của hình vuông chính: A là ngày sinh, B là tháng, C là năm, D là tổng ba số đó. Đây là cách bạn nhìn chính mình, cách người khác thấy bạn, và những gì bạn mang theo.' },
      { term: 'E (trung tâm)', plain: 'Số ở giữa, tổng của bốn góc: năng lượng cốt lõi, nơi mọi phần khác gặp nhau.' },
      { term: 'Đuôi nghiệp', plain: 'Ba số trên cánh dưới của góc D, đọc từ ngoài vào: D, D+(D+E), D+E. Phương pháp gốc coi bộ ba này là “bài tập” mang từ trước, cần nhận ra và chuyển hoá. Bảng các điểm ghi đủ ba số và cách cộng.' },
      { term: 'Hình vuông tổ tiên', plain: 'Hình vuông xoay chéo (F, G, H, I) và hai đường “dòng nam”, “dòng nữ”: những gì bạn nhận từ gia đình qua các thế hệ.' },
      { term: 'Đường tình cảm và tài chính', plain: 'Các điểm trên đoạn chéo nhỏ giữa góc D và góc C: một đầu là cách bạn kết nối với người khác, đầu kia là cách bạn làm việc với tiền bạc. Bảng “Đường tình cảm và đường tài chính” ghi đủ từng điểm.' },
      { term: 'Ba mục đích', plain: 'Mục đích cá nhân (cho bản thân), xã hội (với người xung quanh) và tinh thần (điều bạn hướng tới lâu dài), cộng từ các điểm trên hình.' },
      { term: 'Chu kỳ tuổi', plain: 'Vòng số quanh hình: mỗi cạnh là mười năm, bắt đầu từ 0 tuổi ở góc A rồi đi theo chiều kim đồng hồ.' },
      { term: 'Bảng luân xa', plain: 'Cách phương pháp gốc xếp các con số theo bảy điểm trên cơ thể. Bảng chỉ là cách sắp xếp, không nói gì về sức khoẻ.' },
    ],
  },
};
