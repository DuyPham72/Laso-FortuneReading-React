import { LANG } from '../services/i18n';
import { MethodPageEn, ReliabilityPageEn } from './PagesEn';

export const MethodPage = () => (LANG === 'en' ? <MethodPageEn /> : <MethodPageVi />);
export const ReliabilityPage = () => (LANG === 'en' ? <ReliabilityPageEn /> : <ReliabilityPageVi />);

function MethodPageVi() {
  return (
    <main className="page">
      <article className="prose">
        <h1>Phương pháp</h1>
        <p>NurtuRealm tính mọi thứ ngay trên trình duyệt, bằng các quy tắc cố định: cùng một thông tin sinh luôn cho cùng một kết quả. Mỗi tab kết quả có hộp “Cách tính” ghi rõ quy tắc đã dùng cho lá số của bạn.</p>

        <h2>Thời gian và âm lịch</h2>
        <ul>
          <li>Âm lịch tính theo quy tắc của Hồ Ngọc Đức: tháng bắt đầu vào ngày có trăng mới; tháng 11 là tháng chứa Đông chí; năm có 13 tháng thì tháng đầu tiên không có trung khí là tháng nhuận. Thời điểm trăng mới và tiết khí lấy từ thư viện thiên văn astronomy-engine, nên đúng cho mọi năm trong khoảng 1800–2300.</li>
          <li>Việt Nam dùng kinh tuyến 105°Đ (UTC+7) từ năm 1968; trước đó, và ở miền Nam đến tháng 6/1975, âm lịch tính theo UTC+8. Vì vậy Tết Mậu Thân 1968 là 29/1 ở miền Bắc và 30/1 ở miền Nam. Bạn có thể tự chọn lịch trong Tuỳ chọn nâng cao.</li>
          <li>Giờ địa phương ở Việt Nam theo cơ sở dữ liệu múi giờ IANA (tzdb): miền Nam dùng UTC+8 từ 1960 đến 13/6/1975; miền Bắc dùng UTC+7 từ tháng 10/1954. Ngày sinh trong 1945–1975 hoặc gần vĩ tuyến 17 sẽ có cảnh báo để bạn kiểm tra.</li>
          <li>Giờ mặt trời thật (tắt theo mặc định) = giờ địa phương + hiệu chỉnh kinh độ + phương trình thời gian. Giờ 23:00–23:59 mặc định tính sang ngày hôm sau.</li>
        </ul>

        <h2>Bản đồ sao</h2>
        <p>Hoàng đạo nhiệt đới, địa tâm, vị trí biểu kiến. Hành tinh tính bằng astronomy-engine; khi kiểm thử với Swiss Ephemeris trên 17 lá số, sai lệch lớn nhất dưới 0,3′ (Mặt Trăng 0,06′). Cung Mọc, MC và nhà Placidus tính trực tiếp; ở vĩ độ trên khoảng 66° Placidus không xác định nên dùng Whole Sign. Vị thế (Miếu, Vượng, Tù, Hãm) theo bảng cổ điển cho bảy hành tinh truyền thống; Thiên Vương, Hải Vương, Diêm Vương chỉ có Miếu và Tù theo chủ tinh hiện đại. Chủ tinh các nhà ghi cả chủ cổ điển và hiện đại.</p>

        <h2>Tử Vi</h2>
        <p>Trường phái Việt Nam. Quy tắc an sao chuyển từ dự án mã nguồn mở lasotuvi (theo cụ Thiên Lương), sửa ba chỗ sai so với câu phú (Thai và Dưỡng, Hỏa Linh năm Tỵ Dậu Sửu, Phá Toái), rồi đối chiếu từng sao với 40 lá số của tuvi.cohoc.net. Một số điểm các trường phái khác nhau được để thành tuỳ chọn: Tứ Hóa năm Canh và Nhâm, cách an Khôi Việt, cách tính tháng nhuận. Âm lịch đầu vào luôn là âm lịch Việt Nam. Can của 12 cung tính theo Ngũ Hổ Độn; lưu niên gồm Lưu Thái Tuế, Lưu Lộc Tồn, Lưu Kình Dương, Lưu Đà La, Lưu Thiên Mã và Lưu Tứ Hóa theo can năm. Can cung và lưu niên khớp với iztro trên 399 lá số.</p>

        <h2>Bát Tự</h2>
        <p>Trường phái Tử Bình (Tứ Trụ). Trụ năm đổi tại Lập Xuân, trụ tháng đổi tại các tiết đầu tháng, theo thời điểm thiên văn tuyệt đối tính bằng astronomy-engine. Trụ ngày và trụ giờ theo giờ tại nơi sinh. Bảng tàng can và cách tính tuổi khởi đại vận (3 ngày = 1 năm) giống thư viện mã nguồn mở lunar-javascript. Trên 1.320 lá số (ngẫu nhiên 1901–2099, sát giờ giao tiết và quanh nửa đêm), tứ trụ, thập thần, tàng can và đại vận khớp với lunar-javascript và tyme4py; trụ năm và trụ tháng khớp với vị trí Mặt Trời tính độc lập bằng PyEphem. Thập nhị trường sinh, không vong, thiên can ngũ hợp, lục hợp, lục xung và lục hại khớp với tyme4py và lunar-javascript; tam hợp, tam hội, tam hình và tương phá theo bảng cổ điển. Cách đếm ngũ hành, chấm điểm vượng/nhược và gợi ý hành cân bằng là cách đơn giản hoá của NurtuRealm, không lấy từ một sách cổ cụ thể, và được ghi rõ trong hộp “Cách tính”; các trường phái chấm điểm khác nhau.</p>

        <h2>Thần số học</h2>
        <p>Hệ Pythagoras (A=1 … I=9). Tên tiếng Việt được bỏ dấu và đổi đ thành d. Số Đường đời cộng tất cả chữ số của ngày sinh; nguyên âm theo tiếng Việt (a, ă, â, e, ê, i, o, ô, ơ, u, ư, y; sau khi bỏ dấu là A, E, I, O, U, Y), nên chữ Y luôn là nguyên âm, như trong DUY, NGUYỄN, THÙY; các chữ còn lại là phụ âm. Với các số tính từ tên, mỗi phần của tên được cộng và rút về một chữ số, rồi mới cộng các phần với nhau; số Master 11, 22, 33 chỉ giữ ở tổng cuối. Số Thái độ là ngày cộng tháng sinh, rút về 1–9; số Trưởng thành là Đường đời cộng Sứ mệnh, mỗi số lấy một chữ số. Khi một chỉ số đi qua 13, 14, 16 hoặc 19, NurtuRealm ghi dạng 19/1 và nêu số nợ nghiệp. Mỗi chỉ số hiển thị đủ các bước cộng. Biểu đồ tên đặt từng chữ cái vào ô theo giá trị của nó; biểu đồ tổng hợp gộp ngày sinh và tên. Bốn đỉnh cao: tháng + ngày, ngày + năm, đỉnh 1 + đỉnh 2, tháng + năm (mỗi phần rút về một chữ số); đỉnh 1 kết thúc ở tuổi 36 trừ Đường đời, mỗi đỉnh sau 9 năm; bốn thử thách lấy hiệu của cùng các cặp. Số cân bằng cộng các chữ cái đầu; đam mê ẩn là chữ số xuất hiện nhiều nhất trong tên. Cách tính Đường đời và chữ Y có thể đổi trong “Tuỳ chọn cho người đã biết”.</p>

        <h2>Ma Trận Định Mệnh</h2>
        <p>Phương pháp do Natalia Ladini phát triển: mọi điểm suy ra từ ngày, tháng và tổng chữ số năm sinh bằng phép cộng, giá trị lớn hơn 22 được cộng chữ số cho đến khi không quá 22. Mọi điểm, kể cả đường tình cảm, tài chính, bảng luân xa và chu kỳ tuổi, được đối chiếu với 13 lá số của bandosao.me.</p>

        <h2>Luận giải</h2>
        <p>Văn bản luận giải được viết mới cho NurtuRealm, gắn với từng kết quả bằng quy tắc cố định, không dùng trí tuệ nhân tạo khi chạy. Tab “Tổng hợp” đánh dấu các hệ thống “cùng hướng” khi ít nhất ba hệ thống có cùng một nhãn ngắn do người soạn gán, và không tính điểm số.</p>

        <h2>Nguồn và giấy phép</h2>
        <ul className="src">
          <li>Thuật toán âm lịch: Hồ Ngọc Đức. Thiên văn: astronomy-engine (Don Cross, MIT).</li>
          <li>Kiểm thử: Swiss Ephemeris (chỉ dùng khi phát triển, không phân phối), lunar-javascript (6tail, MIT), iztro (MIT), lasotuvi (doanguyen, MIT); lá số tham khảo từ tuvi.cohoc.net và bandosao.me (ngày sinh giả định).</li>
          <li>Địa danh: GeoNames, CC BY 4.0. Múi giờ: IANA tz database.</li>
        </ul>
      </article>
    </main>
  );
}

function ReliabilityPageVi() {
  return (
    <main className="page">
      <article className="prose">
        <h1>Về độ tin cậy</h1>
        <p>Chiêm tinh, Tử Vi, Bát Tự, thần số học và Ma Trận Định Mệnh là những truyền thống văn hoá có lịch sử và ý nghĩa với nhiều người. NurtuRealm tính chúng chính xác theo quy tắc của từng truyền thống. Tính đúng quy tắc không có nghĩa là các hệ thống này dự đoán được tính cách hay tương lai.</p>

        <h2>Nghiên cứu nói gì</h2>
        <ul>
          <li>Năm 1985, Shawn Carlson thực hiện một thí nghiệm mù đôi trên tạp chí <i>Nature</i>: các nhà chiêm tinh không ghép được lá số với hồ sơ tính cách đúng người tốt hơn mức ngẫu nhiên.</li>
          <li>Geoffrey Dean và cộng sự đã tổng hợp hàng trăm nghiên cứu thực nghiệm trong một thế kỷ và không tìm thấy khả năng dự đoán vượt ngẫu nhiên.</li>
          <li>Một nghiên cứu lớn của Hartmann, Reuter và Nyborg (2006) trên hơn 15.000 người không thấy liên hệ giữa ngày sinh với tính cách hay trí tuệ.</li>
          <li>Hiệu ứng Barnum/Forer (Forer, 1949): mọi người thường thấy một mô tả chung chung là “rất đúng với mình”. Vì vậy cảm giác “trúng” không phải là bằng chứng.</li>
        </ul>

        <h2>Vì sao NurtuRealm không đưa ra lời đoán đáng sợ</h2>
        <p>Niềm tin có thể ảnh hưởng thật đến con người. Nghiên cứu của Phillips và cộng sự trên tạp chí <i>The Lancet</i> (1993) gợi ý rằng những người tin năm sinh của mình gắn với một căn bệnh có kết cục sức khoẻ xấu hơn khi mắc chính bệnh đó. Vì vậy NurtuRealm không nói về bệnh tật, tai nạn hay “năm hạn”, không khuyên quyết định về tiền bạc, sức khoẻ, pháp lý hay chuyện kết hôn, chia tay, và không có con số “độ chính xác”.</p>

        <h2>Nên dùng NurtuRealm thế nào</h2>
        <p>Hãy xem kết quả như một tấm gương để tự chiêm nghiệm, một cách tìm hiểu văn hoá, hoặc đơn giản là để giải trí. Khi nhiều hệ thống “cùng hướng”, đó là gợi ý để suy nghĩ thêm, không phải sự xác nhận.</p>

        <h2>Tài liệu</h2>
        <ul className="src">
          <li>Carlson, S. (1985). A double-blind test of astrology. <i>Nature</i>, 318, 419–425.</li>
          <li>Dean, G., Mather, A., Nias, D. &amp; Smit, R. (2022). <i>Understanding Astrology: A critical review of a thousand empirical studies 1900–2020</i>.</li>
          <li>Forer, B. R. (1949). The fallacy of personal validation. <i>Journal of Abnormal and Social Psychology</i>, 44, 118–123.</li>
          <li>Hartmann, P., Reuter, M. &amp; Nyborg, H. (2006). The relationship between date of birth and individual differences in personality and general intelligence. <i>Personality and Individual Differences</i>, 40, 1349–1362.</li>
          <li>Phillips, D. P., Ruth, T. E. &amp; Wagner, L. M. (1993). Psychology and survival. <i>The Lancet</i>, 342, 1142–1145.</li>
        </ul>
      </article>
    </main>
  );
}
