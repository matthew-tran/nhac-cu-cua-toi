/* =====================================================================
   SCRIPT.JS - Nhạc Cụ Của Tôi
   ---------------------------------------------------------------------
   MỤC LỤC (tìm bằng Ctrl+F theo số mục, ví dụ "1."):
   1. DỮ LIỆU: link Google Sheets, loại, nhánh, thương hiệu, chữ trên nút
   2. NỘI DUNG phần "Cẩm nang chọn đàn" (HUONG_DAN)
   3. TRẠNG THÁI của trang (state)
   4. HÀM TIỆN ÍCH (bỏ dấu, định dạng giá, lọc + sắp xếp)
   5. VẼ GIAO DIỆN (thẻ sản phẩm, chip, danh sách, phần Cẩm nang)
   6. SO SÁNH (thanh dưới đáy, bảng so sánh, lịch sử)
   7. BỘ LỌC GỢI Ý (hộp thoại mở từ ô nổi)
   8. SỰ KIỆN (bấm, gõ, chọn...)
   9. CÓ GÌ MỚI + CẬP NHẬT (mác Mới/Cập nhật, chấm đỏ, nhật ký từ UPDATE.md)
   10. KHỞI ĐỘNG (chạy khi mở trang, tải sản phẩm từ Google Sheets)
   ===================================================================== */


/* =====================================================
   1. DỮ LIỆU: sản phẩm nằm trong Google Sheets, KHÔNG viết trong file này
   Muốn thêm/sửa sản phẩm: sửa trên bảng tính, web tự đọc khi mở trang.
   Tên các cột (dòng đầu của bảng, không đổi):
   capNhat, id, ten, loai, nhanh, hang, gia, moTa, uu, nhuoc, anh, link, phuHop, mau
   - id: không trùng nhau
   - loai: một trong các khóa của LOAI bên dưới (piano, keyboard...)
   - nhanh, hang: ghi trùng tên trong NHANH, HANG bên dưới
   - gia: số tiền
   - uu, nhuoc: nhiều ý thì ngăn bằng dấu ;
   - anh: link ảnh, để trống thì dùng biểu tượng
   - link: link affiliate, chưa có thì ghi #
   - phuHop: nhạc cụ này phù hợp với ai (để trống thì không hiện)
   - mau: các màu, ngăn bằng dấu ;  (ví dụ: Đen;Trắng;Xanh ngọc:#1abc9c)
   - capNhat: ngày thêm/sửa dòng này, dạng 2026-12-19 (ô để Văn bản thuần túy).
     Web dùng cột này để gắn mác "Mới"/"Cập nhật" và hiện ngày cập nhật. Sửa thông tin sản phẩm nào thì nhớ đổi ngày ở dòng đó
   ===================================================== */

/* Link CSV của bảng sản phẩm (Google Sheets đã "Công bố lên web") */
const LINK_BANG = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQ_r-aGpHh4NW6VEBswFADo5kerRtDeq2Ijp4Lg3H7aXM4gc9FVFxz6MSQPSz44RQLs_NB8JUupYfPB/pub?gid=643293734&single=true&output=csv';

/* Ngày hiện ở dòng "Giá và thông tin cập nhật lần cuối". Định dạng NĂM-THÁNG-NGÀY */
const NGAY_CAP_NHAT = '2026-12-15';   // chỉ sửa ngày này khi bạn thực sự kiểm tra lại giá

/* Chữ trên nút dẫn sang sàn bán */
const CHU_NUT_MUA = 'Link mua';      // dùng ở Xem chi tiết và bảng so sánh

/* Màu thường gặp: tên (viết thường, không dấu) -> mã màu để vẽ chấm tròn. Thêm màu mới thì thêm một dòng */
const MAU_SAC = {
    'den': '#222222', 'trang': '#ffffff', 'do': '#d62828', 'xanh duong': '#1f6fd6', 'xanh la': '#2e9e5b',
    'vang': '#f4c430', 'cam': '#f28c28', 'hong': '#f48fb1', 'tim': '#7b4bc4', 'nau': '#7a4a2a',
    'xam': '#8d8d8d', 'bac': '#c0c0c0', 'vang dong': '#b08d57', 'kem': '#f3e9d2', 'go': '#b9854f'
};

/* Một màu thành chấm tròn + tên. Dùng "+" để nối nhiều màu trên một cây đàn (chấm chia đều các màu).
   Ô trong Sheets có thể ghi "Tên:#mã" hoặc "Tên:#mã1+#mã2" để tự chọn màu */
function veMau(m) {
    const [ten, ma] = m.split(':').map(t => t.trim());
    const mau = (ma || ten).split('+').map(t => t.trim())
        .map(t => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t) ? t : MAU_SAC[boDau(t)]);
    if (!(mau.length && mau.every(Boolean))) return `<span class="mau-item">${ten}</span>`;   // màu lạ: chip thường

    // Độ sáng trung bình của các màu: tối thì chữ trắng, sáng thì chữ đen
    const sang = mau.map(c => {
        const h = c.slice(1), f = h.length === 3 ? h.replace(/./g, '$&$&') : h;
        const [r, g, b] = [0, 2, 4].map(i => parseInt(f.substr(i, 2), 16));
        return (r * 299 + g * 587 + b * 114) / 1000;
    }).reduce((a, b) => a + b) / mau.length;

    const nen = mau.length === 1 ? mau[0] : `linear-gradient(90deg, ${mau.join(', ')})`;
    return `<span class="mau-item mau-to" style="background:${nen};color:${sang < 150 ? '#fff' : '#222'}">${ten}</span>`;
}

/* Nút "Xem nơi bán": chỉ có khi sản phẩm đã có link thật */
function nutNoiBan(x) {
    return x.link === '#' ? '' : `<a class="btn" href="${x.link}" target="_blank" rel="sponsored noopener noreferrer">${CHU_NUT_MUA}</a>`;
}

/* Các loại nhạc cụ: key (piano, guitar...) là mã dùng trong dữ liệu; ten là chữ hiện trên chip và nhãn; icon là emoji */
const LOAI = {
    piano:    { ten: 'Piano',        icon: '🎼' },
    keyboard: { ten: 'Keyboard',     icon: '🎹' },
    violin:   { ten: 'Violin',       icon: '🎻' },
    guitar:   { ten: 'Guitar',       icon: '🎸' },
    bass:     { ten: 'Bass',         icon: '🎸' },
    trong:    { ten: 'Drum',         icon: '🥁' }
};

/* NHÁNH và THƯƠNG HIỆU của từng loại: cố định, dùng cho bộ lọc gợi ý.
   Muốn thêm nhánh/hãng mới thì thêm vào đây. Trường nhanh và hang của sản phẩm
   (trong mảng nhacCu bên dưới) phải ghi trùng đúng tên trong 2 danh sách này. */
const NHANH = {
    piano:    ['Upright Piano', 'Grand Piano', 'Portable Digital Piano', 'Console Digital Piano', 'Silent Piano'],
    keyboard: ['Arranger Keyboard', 'Stage Piano', 'Synthesizer', 'Workstation', 'MIDI Controller'],
    violin:   ['Acoustic Violin', 'Electric Violin (Silent)'],
    guitar:   ['Acoustic Guitar', 'Classical Guitar', 'Electro-Acoustic Guitar', 'Stratocaster-style Electric Guitar', 'Les Paul-style Electric Guitar'],
    bass:     ['4-String Bass', '5-String Bass', '6-String Bass', 'Fretless Bass'],
    trong:    ['Acoustic Drum Kit', 'Electronic Drum Kit', 'Cajon', 'Practice Pad']
};

const HANG = {
    piano:    ['Yamaha', 'Roland', 'Casio', 'Kawai', 'Korg', 'Kurzweil', 'Steinway & Sons', 'Samick', 'Pearl River', 'Nord', 'Artesia', 'Medeli', 'Williams', 'Bechstein', 'Petrof', 'Schimmel', 'Boston'],
    keyboard: ['Yamaha', 'Casio', 'Roland', 'Korg', 'Kurzweil', 'Nord', 'Medeli', 'Alesis', 'Akai Professional', 'Arturia', 'Novation', 'M-Audio', 'Behringer', 'Moog', 'Sequential', 'Native Instruments', 'Studiologic', 'Hammond'],
    violin:   ['Yamaha', 'Stentor', 'Cremona', 'Eastman', 'Knilling', 'Scott Cao', 'Yita', 'Cecilio', 'Mendini', 'Bellafina', 'Palatino', 'Fiddlerman', 'Kapok', 'Gewa', 'Stagg', 'NS Design', 'Suzuki', 'Jay Haide'],
    guitar:   ['Yamaha', 'Fender', 'Squier', 'Gibson', 'Epiphone', 'Ibanez', 'Taylor', 'Martin', 'Cort', 'Takamine', 'Enya', 'Seagull', 'PRS', 'ESP', 'Jackson', 'Schecter', 'Gretsch', 'Cordoba', 'Washburn', 'Kapok', 'Stagg', 'Alhambra'],
    bass:     ['Fender', 'Squier', 'Yamaha', 'Ibanez', 'Music Man', 'Warwick', 'Spector', 'ESP', 'Epiphone', 'Gibson', 'Rickenbacker', 'Hofner', 'Schecter', 'Cort', 'Sire', 'Lakland', 'Dingwall'],
    trong:    ['Yamaha', 'Roland', 'Alesis', 'Pearl', 'Tama', 'Mapex', 'DW', 'Ludwig', 'Gretsch', 'Sonor', 'Millenium', 'Medeli', 'Gewa', 'LP (Latin Percussion)', 'Meinl', 'Nux', 'Zildjian', 'Sabian', 'Paiste', 'Simmons']
};

/* Danh sách sản phẩm: được đổ vào từ bảng tính lúc mở trang (xem mục 9) */
let nhacCu = [];
let trangThaiTai = 'dang-tai';   // 'dang-tai' | 'xong' | 'loi'
const THONG_BAO_TAI = {
    'dang-tai': 'Đang tải danh sách nhạc cụ...',
    'loi':      'Chưa tải được danh sách nhạc cụ. Bạn thử tải lại trang nhé.'
};

/* =====================================================
   2. NỘI DUNG PHẦN "CẨM NANG CHỌN ĐÀN"
   Hiện ở cuối trang, đổi theo chip đang chọn.
   - tomTat: câu tóm tắt hiện khi chọn chip "Tất cả"
   - moTa, nhanh, cachChon: hiện khi chọn một loại cụ thể
   ===================================================== */
/* Đoạn lời khuyên về ngân sách, dùng chung cho mọi loại */
const NGAN_SACH = 'Đừng mua rẻ nhất, cũng đừng mua đắt nhất. Chọn dòng phổ thông của hãng uy tín, rồi cộng thêm khoảng 10-15% cho phụ kiện (bao đàn, dây dự phòng, tai nghe, chân đế, amply nhỏ...).';

/* Chữ trong cachChon có thể dùng <b>chữ đậm</b> */
const HUONG_DAN = {
    piano: {
        tomTat: 'Ở chung cư hoặc nhà ống thì chọn piano điện 88 phím có phím búa. Piano cơ chỉ hợp khi có chỗ rộng và chịu được chi phí chỉnh dây định kỳ.',
        moTa: 'Piano là nhạc cụ 88 phím, nền tảng tốt nhất để học nhạc lý và đọc nốt. Có hai nhánh chính: piano cơ (âm thanh phát ra từ dây và búa thật) và piano điện (âm thanh thu mẫu từ piano thật, phát qua loa).',
        nhanh: [
            { ten: 'Upright Piano', mo: 'Dây và búa đặt thẳng đứng nên chiếm ít chỗ hơn đại dương cầm. Âm thanh thật, cảm giác phím tốt, nhưng nặng, đắt, khó vận chuyển và cần chỉnh dây định kỳ.' },
            { ten: 'Grand Piano', mo: 'Dây nằm ngang, âm thanh và cảm giác phím tốt nhất, dành cho phòng lớn, trường nhạc, biểu diễn. Rất đắt và chiếm nhiều diện tích.' },
            { ten: 'Console Digital Piano', mo: 'Có chân đế cố định và đủ pedal, hình dáng gần giống piano cơ, đặt cố định trong nhà. Dùng được tai nghe.' },
            { ten: 'Portable Digital Piano', mo: 'Thân mỏng, nhẹ, dễ cất và mang đi, hợp phòng nhỏ và người mới. Thường phải mua thêm chân đế và pedal.' },
            { ten: 'Silent Piano', mo: 'Piano cơ có bộ giảm âm để tập bằng tai nghe. Tiện nhưng giá cao.' }
        ],
        cachChon: [
            '<b>Ưu tiên phím trước:</b> chọn 88 phím, có búa (hammer action) và cảm ứng lực. Phím nhựa nhẹ như keyboard sẽ làm tay khó quen khi chuyển sang piano thật.',
            '<b>Ở chung cư, nhà ống, hay học buổi tối:</b> chọn piano điện. Piano cơ tiếng rất lớn, dễ gây phiền hàng xóm.',
            '<b>Pedal:</b> cần ít nhất 1 pedal sustain (pedal phải). Dòng dạng gọn thường phải mua thêm.',
            '<b>Học bài bản, lâu dài:</b> nên chọn piano điện dạng tủ hoặc piano cơ để có đủ pedal và phím tốt.',
            '<b>Mua piano cơ cũ:</b> luôn nhờ thợ chỉnh đàn kiểm tra (bảng cộng hưởng, chốt dây, búa) trước khi trả tiền.'
        ]
    },
    keyboard: {
        tomTat: 'Muốn đệm hát và chơi nhiều thể loại thì chọn keyboard có điệu 61 phím. Muốn đi biểu diễn hoặc chơi gần giống piano thì chọn stage piano.',
        moTa: 'Keyboard là nhạc cụ phím điện tử có nhiều âm sắc (piano, organ, đàn dây, trống...). Khác piano điện ở chỗ ưu tiên sự đa dạng âm thanh và tính năng, phím thường nhẹ hơn.',
        nhanh: [
            { ten: 'Arranger Keyboard', mo: 'Có bộ nhịp điệu và hòa âm tự động: bạn bấm hợp âm, máy tự chơi trống, bass, guitar theo. Hợp đệm hát, tự biên tự diễn, quán cà phê.' },
            { ten: 'Stage Piano', mo: 'Tập trung vào chất lượng âm thanh (piano, electric piano, organ), phím nặng, vỏ chắc, xuất âm thanh ra loa hoặc mixer. Thường dùng đi biểu diễn, chơi trong ban nhạc.' },
            { ten: 'Synthesizer và Workstation', mo: 'Tạo và chỉnh âm thanh điện tử, có thể thu và làm nhạc. Dành cho người sản xuất nhạc, hòa âm.' },
            { ten: 'MIDI Controller', mo: 'Chỉ là bàn phím điều khiển, không tự phát tiếng, phải nối với máy tính hoặc điện thoại và phần mềm. Rẻ, gọn, hợp làm nhạc trên máy tính.' }
        ],
        cachChon: [
            '<b>Xác định mục đích trước:</b> đệm hát và giải trí thì chọn có điệu; biểu diễn hoặc ban nhạc thì chọn stage piano; làm nhạc trên máy tính thì chọn MIDI controller.',
            '<b>Số phím:</b> 61 phím đủ để đệm hát và làm quen. Nếu định học piano nghiêm túc thì chọn 76 hoặc 88 phím, phím nặng.',
            '<b>Phím cảm ứng lực (touch response):</b> bấm mạnh nhẹ cho âm to nhỏ khác nhau. Người mới nên chọn có tính năng này.',
            '<b>Độ đa âm (polyphony):</b> từ 64 trở lên để nốt không bị đứt khi nhấn pedal.',
            '<b>Cổng kết nối:</b> cần cổng tai nghe, ngõ ra loa (line out), USB hoặc MIDI. Đi biểu diễn thì cần thêm pedal sustain.'
        ]
    },
    violin: {
        tomTat: 'Chọn đúng cỡ đàn (người lớn thường dùng 4/4), mua trọn bộ có vĩ và hộp, và nhờ thợ hoặc giáo viên chỉnh đàn lần đầu.',
        moTa: 'Violin là đàn dây kéo vĩ, 4 dây. Đàn không có phím nên người chơi phải tự bấm đúng cao độ, vì vậy chọn đúng đàn và chỉnh đúng ngay từ đầu càng quan trọng. Hầu hết mẫu violin có nhiều cỡ (4/4, 3/4, 1/2, 1/4...); giá và thông tin trên trang thường là của cỡ 4/4 dành cho người lớn, các cỡ nhỏ có thể có giá khác.',
        nhanh: [
            { ten: 'Acoustic Violin', mo: 'Thùng gỗ, âm vang tự nhiên. Có nhiều cỡ từ nhỏ đến 4/4 theo chiều dài tay người chơi.' },
            { ten: 'Cỡ đàn: 4/4, 3/4, 1/2, 1/4...', mo: 'Người lớn và thiếu niên thường dùng 4/4. Trẻ nhỏ dùng cỡ nhỏ hơn và đổi lên cỡ lớn khi lớn.' },
            { ten: 'Electric Violin (Silent)', mo: 'Thân mỏng, tiếng nhỏ khi tập, cắm tai nghe hoặc loa. Hợp tập khuya và biểu diễn có khuếch đại, nhưng cảm giác hơi khác violin thường.' }
        ],
        cachChon: [
            '<b>Chọn đúng cỡ:</b> duỗi tay trái ra, đàn đúng cỡ khi bạn nắm được đầu cuộn đàn mà khuỷu tay vẫn hơi cong thoải mái. Trẻ em nên thử trực tiếp hoặc nhờ giáo viên đo.',
            '<b>Mua trọn bộ:</b> đàn, vĩ, hộp đàn, nhựa thông (rosin), thường kèm kê cằm. Mua lẻ từng món sẽ tốn hơn.',
            '<b>Nhờ thợ hoặc giáo viên chỉnh đàn lần đầu</b> (cầu đàn, dây, độ cao). Đàn không chỉnh thường âm gắt, khó bấm, dễ gây nản.',
            '<b>Tránh đàn quá rẻ, không rõ nguồn gốc:</b> nhiều cái chỉ giống violin về hình dáng, khó lên dây và nhanh hỏng.',
            '<b>Tập khuya hoặc ở chung cư:</b> cân nhắc violin điện kèm tai nghe, hoặc mua mute gắn lên cầu đàn để giảm tiếng.'
        ]
    },
    guitar: {
        tomTat: 'Đệm hát, nhạc nhẹ thì chọn guitar thùng. Rock, solo thì chọn guitar điện (nhớ tính thêm tiền amply). Học bài bản thì chọn classic dây nylon.',
        moTa: 'Guitar là đàn dây gảy 6 dây, phổ biến nhất để đệm hát. Hai nhánh lớn là guitar thùng (acoustic, phát tiếng bằng thùng đàn) và guitar điện (cần khuếch đại qua amply).',
        nhanh: [
            { ten: 'Acoustic Guitar', mo: 'Âm sáng, vang, hợp đệm hát, folk, pop. Lúc đầu dây sắt bấm đau tay hơn dây nylon.' },
            { ten: 'Classical Guitar', mo: 'Cần đàn rộng hơn, dây mềm, êm tay, âm ấm. Hợp học bài bản, fingerstyle, nhạc cổ điển, flamenco.' },
            { ten: 'Electro-Acoustic Guitar', mo: 'Guitar thùng gắn sẵn pickup và EQ, cắm thẳng vào loa hoặc mixer, hợp đi biểu diễn.' },
            { ten: 'Stratocaster-style Electric Guitar', mo: 'Pickup đơn (single coil), âm sáng, trong. Hợp pop, blues, funk, rock nhẹ.' },
            { ten: 'Les Paul-style Electric Guitar', mo: 'Pickup đôi (humbucker), âm dày, mạnh, ít nhiễu. Hợp rock, metal, blues nặng.' }
        ],
        cachChon: [
            '<b>Chọn theo thể loại bạn muốn chơi,</b> không chọn theo thương hiệu: đệm hát thì guitar thùng, rock hoặc solo thì guitar điện.',
            '<b>Guitar điện cần thêm:</b> amply, dây cáp, dây đeo, bộ chỉnh dây (tuner). Tính thêm tiền cho các món này, hoặc dùng amply nhỏ hay tai nghe để tập trong nhà.',
            '<b>Cỡ thân đàn:</b> dáng dreadnought to và âm lớn; dáng nhỏ (parlor, travel) hợp người nhỏ con hoặc trẻ em.',
            '<b>Kiểm tra trước khi mua:</b> cần đàn thẳng, không nứt, dây không quá cao (dây càng thấp càng dễ bấm). Nhờ shop chỉnh đàn (setup) giúp.',
            '<b>Người mới:</b> nên chọn dòng phổ thông của hãng uy tín thay vì đàn quá rẻ, vì đàn rẻ thường khó bấm, dễ lệch âm.'
        ]
    },
    bass: {
        tomTat: 'Người mới chọn bass 4 dây thường. Nhớ tính thêm amply bass và dây cáp, không dùng chung amply guitar được.',
        moTa: 'Bass là đàn giữ nền (nhịp và âm trầm) của ban nhạc. Phổ biến nhất là bass điện 4 dây, lên dây giống 4 dây trầm của guitar nhưng thấp hơn một quãng tám, và cần amply.',
        nhanh: [
            { ten: '4-String Bass', mo: 'Chuẩn phổ biến nhất, đủ cho hầu hết bài hát và dễ học nhất.' },
            { ten: '5-String Bass', mo: 'Thêm dây trầm hơn, dùng nhiều trong metal, funk, gospel, jazz. Cần đàn rộng hơn, hơi nặng hơn.' },
            { ten: '6-String Bass', mo: 'Thêm dây cao, hợp solo và jazz fusion. Không dành cho người mới.' },
            { ten: 'Kiểu P (Precision) và J (Jazz)', mo: 'P-Bass: âm dày, chắc, hợp rock, pop. J-Bass: âm sáng, linh hoạt, hợp funk, jazz.' },
            { ten: 'Fretless Bass', mo: 'Không có phím chặn nên người chơi phải tự tìm đúng vị trí nốt, giống violin. Dành cho người đã có kinh nghiệm.' }
        ],
        cachChon: [
            '<b>Người mới:</b> chọn bass 4 dây, kiểu P hoặc J, thang đàn chuẩn. Người nhỏ con hoặc trẻ em có thể thử đàn ngắn (short scale) cho dễ bấm.',
            '<b>Phải có amply bass riêng:</b> loa guitar không chịu được âm trầm của bass, dễ hỏng. Có thể bắt đầu bằng amply tập nhỏ hoặc cắm tai nghe.',
            '<b>Pickup thụ động (passive)</b> đơn giản, không cần pin. <b>Pickup chủ động (active)</b> cần pin 9V, có EQ riêng, hợp người đã quen.',
            '<b>Kiểm tra trước khi mua:</b> cần đàn thẳng, dây không quá cao, phím không rè. Nhờ shop chỉnh đàn.',
            '<b>Phụ kiện:</b> dây cáp, dây đeo (bass nặng hơn guitar), bộ chỉnh dây.'
        ]
    },
    trong: {
        tomTat: 'Ở chung cư thì chọn trống điện tử hoặc cajon. Có phòng riêng hoặc phòng tập thì chọn trống cơ. Mới làm quen thì cajon hoặc pad tập.',
        moTa: 'Trống giữ nhịp cho cả ban nhạc. Có nhiều dạng, từ cajon nhỏ gọn đến bộ trống cơ đầy đủ, mỗi loại hợp với không gian và mục đích khác nhau.',
        nhanh: [
            { ten: 'Cajon', mo: 'Hộp gỗ ngồi lên và gõ, cho âm giống trống bass và snare. Nhỏ gọn, êm, hợp đệm hát, quán cà phê, ít tốn chỗ.' },
            { ten: 'Electronic Drum Kit', mo: 'Pad cảm ứng, nghe bằng tai nghe hoặc loa, rất êm, thường có bài tập tích hợp. Có loại mặt lưới (mesh, êm, cảm giác gần trống thật) và mặt cao su (cứng hơn, rẻ hơn).' },
            { ten: 'Acoustic Drum Kit', mo: 'Bộ trống thật (thường 5 trống và các chũm chọe). Âm thanh và cảm giác tốt nhất nhưng tiếng rất lớn, cần phòng cách âm và nhiều chỗ.' },
            { ten: 'Practice Pad', mo: 'Miếng cao su để gõ luyện kỹ thuật tay. Rẻ, êm, nên có thêm bên cạnh bộ trống.' }
        ],
        cachChon: [
            '<b>Ở chung cư hoặc nhà ống:</b> chọn trống điện tử hoặc cajon. Trống cơ tiếng rất lớn, phải cách âm.',
            '<b>Trống điện tử:</b> ưu tiên mặt lưới (mesh) và chân đạp (pedal) tốt, vì pedal ảnh hưởng cảm giác chơi lâu dài. Có thể nâng cấp pedal sau.',
            '<b>Kiểm tra bộ trống:</b> đủ pad (bộ cơ bản thường có 4 trống và vài chũm chọe), có cổng ra tai nghe và loa, có bài tập tích hợp.',
            '<b>Phụ kiện bắt buộc:</b> ghế ngồi chỉnh được độ cao, tai nghe, dùi trống. Trống cơ nên có bộ giảm âm nếu tập ở nhà.',
            '<b>Muốn đệm hát nhẹ nhàng:</b> cajon là lựa chọn rẻ và gọn nhất.'
        ]
    }
};

/* Đọc / ghi dữ liệu lưu trên trình duyệt của người xem (yêu thích, lịch sử).
   Bọc try/catch vì có trình duyệt chặn lưu trữ, khi đó web vẫn chạy bình thường */
function docLuu(ten) {
    try {
        const v = JSON.parse(localStorage.getItem(ten));
        return Array.isArray(v) ? v : [];
    } catch { return []; }
}
function ghiLuu(ten, giaTri) {
    try { localStorage.setItem(ten, JSON.stringify(giaTri)); } catch { /* không lưu được thì thôi */ }
}
/* Trình duyệt đã từng lưu khóa này chưa (để biết người xem có phải lần đầu không) */
function coLuu(ten) {
    try { return localStorage.getItem(ten) !== null; } catch { return false; }
}

/* =====================================================
   3. TRẠNG THÁI CỦA TRANG
   Những thứ trang cần nhớ trong lúc người dùng thao tác
   ===================================================== */
const state = {
    tuKhoa: '',
    loai: 'tat-ca',
    sapXep: 'mac-dinh',
    chon: new Set(),       // id các sản phẩm đang chọn để so sánh
    trang: 1,              // trang đang xem
    chiYeuThich: false,    // đang bật nút "Yêu thích" hay không
    yeuThich: new Set(docLuu('yeuThich')),   // id các sản phẩm đã thả tim
    lichSu: docLuu('lichSuSoSanh'),          // mỗi phần tử là mảng id của một lần so sánh, mới nhất đứng đầu
    daDoc: new Map(),      // id -> ngày capNhat mà người xem đã thấy (xem mục 9)
    lanDau: false,         // true = người xem vào lần đầu (chưa có dữ liệu "đã đọc" trong trình duyệt)
    phienBan: [],          // các phiên bản đọc từ UPDATE.md
    nhatKy: 'dang-tai',    // 'dang-tai' | 'xong' | 'loi'
    pbChon: '',            // phiên bản đang xem trong hộp Cập nhật
    daDocPB: new Set()     // các phiên bản đã đọc
};
const TOI_DA_SO_SANH = 3;   // số sản phẩm tối đa được so sánh cùng lúc
const SO_THE_MOI_TRANG = 15;
const TOI_DA_LICH_SU = 20;  // chỉ nhớ 20 lần so sánh gần nhất
const SO_DONG_LICH_SU = 3;  // số dòng lịch sử thấy được, hơn thì cuộn

/* =====================================================
   4. HÀM TIỆN ÍCH
   ===================================================== */

/* Bỏ dấu tiếng Việt và chuyển chữ thường, để tìm "trong" vẫn ra "Trống" */
function boDau(s) {
    return s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase();
}

/* 2900000 -> "2.900.000₫" */
function formatGia(n) {
    return n.toLocaleString('vi-VN') + '₫';
}

/* Tìm sản phẩm theo id */
function layNhacCu(id) {
    return nhacCu.find(x => x.id === id);
}

/* Bỏ phần tử trùng trong mảng */
function duyNhat(arr) {
    return [...new Set(arr)];
}

/* Lọc sản phẩm theo chip + từ khóa tìm kiếm, rồi sắp xếp theo lựa chọn. Tìm kiếm khớp tên, loại, hãng, nhánh */
function locVaSapXep() {
    const q = boDau(state.tuKhoa.trim());
    let ds = nhacCu.filter(x => {
        const dungLoai = state.loai === 'tat-ca' || x.loai === state.loai;
        const dungTen = q === '' || boDau([x.ten, LOAI[x.loai].ten, x.hang, x.nhanh].join(' ')).includes(q);
        const dungTim = !state.chiYeuThich || state.yeuThich.has(x.id);
        return dungLoai && dungTen && dungTim;
    });
    if (state.sapXep === 'gia-tang') ds.sort((a, b) => a.gia - b.gia);
    if (state.sapXep === 'gia-giam') ds.sort((a, b) => b.gia - a.gia);
    const theoChu = (a, b) => a.localeCompare(b, 'vi');
    if (state.sapXep === 'ten')       ds.sort((a, b) => theoChu(a.ten, b.ten));
    if (state.sapXep === 'ten-nguoc') ds.sort((a, b) => theoChu(b.ten, a.ten));
    if (state.sapXep === 'hang')      ds.sort((a, b) => theoChu(a.hang, b.hang) || theoChu(a.ten, b.ten));
    if (state.sapXep === 'dong')      ds.sort((a, b) => theoChu(a.nhanh, b.nhanh) || theoChu(a.ten, b.ten));
    return ds;
}

/* Đọc chữ CSV thành mảng các dòng, mỗi dòng là mảng các ô (ô có dấu phẩy được bọc trong "...") */
function docCSV(text) {
    const bang = [];
    let dong = [], o = '', trongNgoac = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (trongNgoac) {
            if (c === '"' && text[i + 1] === '"') { o += '"'; i++; }
            else if (c === '"') trongNgoac = false;
            else o += c;
        }
        else if (c === '"') trongNgoac = true;
        else if (c === ',') { dong.push(o); o = ''; }
        else if (c === '\n') { dong.push(o); bang.push(dong); dong = []; o = ''; }
        else if (c !== '\r') o += c;
    }
    dong.push(o);
    bang.push(dong);
    return bang;
}

/* Đổi các dòng của bảng thành danh sách sản phẩm. Dòng thiếu/sai thông tin bị bỏ qua và báo trong Console (F12) */
function taoDanhSach(bang) {
    const cot = bang[0].map(t => t.trim());
    const ids = new Set();
    const ds = [];

    bang.slice(1).forEach((dong, i) => {
        // Bỏ ký tự < > và đổi dấu " để chữ trong bảng không làm vỡ giao diện
        const r = {};
        cot.forEach((ten, j) => {
            r[ten] = (dong[j] || '').normalize('NFC').trim().replace(/[<>]/g, '').replace(/"/g, '”');
        });
        if (Object.values(r).every(v => v === '')) return;      // dòng trống

        const loai = (r.loai || '').toLowerCase();
        const gia = Number((r.gia || '').replace(/\D/g, ''));   // nhận cả 12900000 lẫn 12.900.000
        if (!r.id || !r.ten || !Object.hasOwn(LOAI, loai) || !gia || ids.has(r.id)) {
            console.warn(`Bỏ qua dòng ${i + 2}: kiểm tra id (không trùng), ten, loai, gia`, r);
            return;
        }
        if (!NHANH[loai].includes(r.nhanh) || !HANG[loai].includes(r.hang)) {
            console.warn(`Dòng ${i + 2}: nhanh hoặc hang không trùng tên trong danh sách, bộ lọc sẽ không tìm ra`, r);
        }
        ids.add(r.id);

        const tach = s => (s || '').split(';').map(t => t.trim()).filter(Boolean);
        ds.push({
            id: r.id, ten: r.ten, loai, nhanh: r.nhanh || '', hang: r.hang || '',
            gia, mau: tach(r.mau),
            moTa: r.moTa || '', uu: tach(r.uu), nhuoc: tach(r.nhuoc),
            anh: r.anh || '',
            phuHop: r.phuHop || '',
            capNhat: /^\d{4}-\d{2}-\d{2}$/.test(r.capNhat) ? r.capNhat : '',
            link: /^https?:\/\//i.test(r.link) ? r.link : '#'
        });
    });
    return ds;
}

/* =====================================================
   5. VẼ GIAO DIỆN
   ===================================================== */
const elDanhSach = document.querySelector('#danh-sach');
const elChips    = document.querySelector('#chips');
const elDem      = document.querySelector('#dem');
const elPhanTrang = document.querySelector('#phan-trang');
const elLocTim   = document.querySelector('#yt-loc');

/* Nút trái tim (dùng ở thẻ và kết quả gợi ý) */
function veTim(x) {
    const co = state.yeuThich.has(x.id);
    return `<button type="button" class="tim" data-tim="${x.id}" aria-pressed="${co}" aria-label="Yêu thích ${x.ten}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.9 1.1 5.3 3 1.4-1.9 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>
    </button>`;
}

/* HTML của một thẻ sản phẩm (bản gọn). Ưu, nhược điểm xem trong "Xem chi tiết" */
function veCard(x) {
    const media = x.anh
        ? `<img src="${x.anh}" alt="${x.ten}" loading="lazy">`
        : `<span aria-hidden="true">${LOAI[x.loai].icon}</span>`;
    const checked = state.chon.has(x.id) ? 'checked' : '';

    return `
        <article class="card" data-nhan-id="${x.id}">
            <div class="card-top">
                <div class="card-media">${media}<span class="badge">${LOAI[x.loai].ten}</span>${veTim(x)}</div>
                ${stickerNhan(x)}
            </div>
            <h3>${x.ten}</h3>
            <p class="meta">${x.nhanh}</p>
            <p class="desc">${x.moTa}</p>
            ${x.phuHop ? `<p class="fit"><b>Phù hợp với:</b> ${x.phuHop}</p>` : ''}
            <p class="price-row"><small>Giá tham khảo</small><span class="price">${formatGia(x.gia)}</span></p>
            <div class="card-actions">
                <button type="button" class="btn-outline" data-chi-tiet="${x.id}">Xem chi tiết</button>
                <label class="cmp"><input type="checkbox" data-id="${x.id}" ${checked}> So sánh</label>
            </div>
        </article>
    `;
}

/* Mở hộp thoại dùng chung cho "Xem chi tiết" và "So sánh" */
function moHopThoai(tieuDe, laChiTiet) {
    elDialog.querySelector('.dlg-head h2').textContent = tieuDe;
    elDialog.classList.toggle('chi-tiet', laChiTiet);
    elDialog.showModal();
    elDialog.scrollTop = 0;
}

/* Thông tin đầy đủ của một nhạc cụ, các phần cách nhau bằng đường ngang */
function moChiTiet(id) {
    const x = layNhacCu(id);
    const muc = (tieuDe, ds, kieu) => ds.length
        ? `<hr><h3>${tieuDe}</h3><ul class="pros">${ds.map(t => `<li class="${kieu}">${t}</li>`).join('')}</ul>`
        : '';

    elBody.innerHTML = `
        ${x.anh ? `<img class="ct-anh" src="${x.anh}" alt="${x.ten}">` : ''}
        <p class="meta">${[LOAI[x.loai].ten, x.nhanh, x.hang].filter(Boolean).join(' · ')}</p>
        <p>${x.moTa}</p>
        ${muc('Ưu điểm', x.uu, 'plus')}
        ${muc('Nhược điểm', x.nhuoc, 'minus')}
        ${x.phuHop ? `<hr><h3>Phù hợp với</h3><p>${x.phuHop}</p>` : ''}
        ${x.mau.length ? `<hr><h3>Màu sắc</h3><p class="mau">${x.mau.map(veMau).join('')}</p>` : ''}
        <hr>
        <div class="ct-gia">
            <p class="price-row"><small>Giá tham khảo</small><span class="price">${formatGia(x.gia)}</span></p>
            ${nutNoiBan(x)}
        </div>
    `;
    moHopThoai(x.ten, true);
}

document.addEventListener('click', e => {
    const nut = e.target.closest('[data-chi-tiet]');
    if (!nut) return;
    moChiTiet(nut.dataset.chiTiet);
    danhDauDaDoc([nut.dataset.chiTiet]);      // xem chi tiết rồi thì mất mác Mới/Cập nhật
});

/* Vẽ hàng chip: Tất cả + từng loại, chip đang chọn có class "active" */
function veChips() {
    const tatCa = [{ key: 'tat-ca', ten: 'Tất cả' }]
        .concat(Object.keys(LOAI).map(k => ({ key: k, ten: LOAI[k].icon + ' ' + LOAI[k].ten })));
    elChips.innerHTML = tatCa.map(c => `
        <button type="button" class="chip ${state.loai === c.key ? 'active' : ''}"
                data-loai="${c.key}" aria-pressed="${state.loai === c.key}">${c.ten}</button>
    `).join('');
}

/* Vẽ lại danh sách thẻ, dòng "Hiển thị ..." và nút chuyển trang. Gọi mỗi khi bộ lọc thay đổi */
function render() {
    veNutYeuThich();
    if (trangThaiTai !== 'xong') {           // chưa có dữ liệu thì chỉ hiện thông báo
        elDem.textContent = '';
        elPhanTrang.innerHTML = '';
        elDanhSach.innerHTML = `<div class="empty">${THONG_BAO_TAI[trangThaiTai]}</div>`;
        return;
    }
    const ds = locVaSapXep();
    const soTrang = Math.max(1, Math.ceil(ds.length / SO_THE_MOI_TRANG));
    state.trang = Math.min(state.trang, soTrang);
    const dau = (state.trang - 1) * SO_THE_MOI_TRANG;
    const trangNay = ds.slice(dau, dau + SO_THE_MOI_TRANG);

    elDem.textContent = soTrang > 1
        ? `Hiển thị ${dau + 1}–${dau + trangNay.length} trong ${ds.length} nhạc cụ`
        : `Hiển thị ${ds.length} / ${nhacCu.length} nhạc cụ`;

    const rong = state.chiYeuThich
        ? 'Chưa có nhạc cụ yêu thích nào ở mục này. Bấm hình trái tim trên thẻ để lưu.'
        : 'Không tìm thấy nhạc cụ phù hợp. Thử đổi từ khóa hoặc chọn "Tất cả".';
    elDanhSach.innerHTML = ds.length ? trangNay.map(veCard).join('') : `<div class="empty">${rong}</div>`;

    elPhanTrang.innerHTML = soTrang < 2 ? '' : Array.from({ length: soTrang }, (_, i) => `
        <button type="button" class="page-btn" data-trang="${i + 1}"
                ${i + 1 === state.trang ? 'aria-current="page"' : ''}>Trang ${i + 1}</button>
    `).join('');
}

/* Chữ và trạng thái của nút "Yêu thích" cạnh chip */
function veNutYeuThich() {
    const n = nhacCu.filter(x => state.yeuThich.has(x.id)).length;
    elLocTim.textContent = `${state.chiYeuThich ? '♥' : '♡'} Yêu thích${n ? ` (${n})` : ''}`;
    elLocTim.setAttribute('aria-pressed', state.chiYeuThich);
}

/* Vẽ phần "Cẩm nang chọn đàn" theo chip đang chọn (nội dung lấy từ HUONG_DAN) */
function veHuongDan() {
    const elTieuDe = document.querySelector('#cc-tieu-de');
    const elNoiDung = document.querySelector('#cc-noi-dung');

    if (state.loai === 'tat-ca') {
        elTieuDe.textContent = 'Cẩm nang chọn đàn';
        elNoiDung.innerHTML = `
            <p class="g-mota">Chọn một loại nhạc cụ ở phía trên để xem mô tả, các dòng phổ biến và cách chọn riêng. Dưới đây là gợi ý nhanh cho từng loại:</p>
            <div class="tips-grid">
                ${Object.keys(LOAI).map(k => `
                    <div class="tip"><h3>${LOAI[k].icon} ${LOAI[k].ten}</h3><p>${HUONG_DAN[k].tomTat}</p></div>
                `).join('')}
                <div class="tip"><h3>💰 Ngân sách</h3><p>${NGAN_SACH}</p></div>
            </div>
        `;
        return;
    }

    const g = HUONG_DAN[state.loai];
    elTieuDe.textContent = `${LOAI[state.loai].icon} ${LOAI[state.loai].ten}: mô tả và cách chọn`;
    elNoiDung.innerHTML = `
        <p class="g-mota">${g.moTa}</p>
        <h3 class="sub">Các dòng phổ biến</h3>
        <div class="tips-grid">
            ${g.nhanh.map(n => `<div class="tip"><h3>${n.ten}</h3><p>${n.mo}</p></div>`).join('')}
        </div>
        <h3 class="sub">Cách chọn</h3>
        <ul class="g-list">${g.cachChon.map(t => `<li>${t}</li>`).join('')}</ul>
        <p class="g-mota"><b>Ngân sách:</b> ${NGAN_SACH}</p>
    `;
}

/* =====================================================
   6. SO SÁNH
   ===================================================== */
const elBar    = document.querySelector('#cmp-bar');
const elText   = document.querySelector('#cmp-text');
const elDialog = document.querySelector('#cmp-dialog');
const elBody   = document.querySelector('#cmp-body');

/* Cập nhật thanh so sánh dưới đáy: ẩn khi chưa chọn gì, nút So sánh chỉ bấm được khi chọn từ 2 sản phẩm.
   Đồng thời đồng bộ ô tick trong kết quả gợi ý theo state.chon */
function capNhatThanhSoSanh() {
    const n = state.chon.size;
    elBar.hidden = n === 0;
    document.body.classList.toggle('has-cmp', n > 0);
    elText.textContent = n < 2
        ? `Đã chọn ${n}/${TOI_DA_SO_SANH}. Chọn thêm ít nhất 1 sản phẩm để so sánh.`
        : `Đã chọn ${n}/${TOI_DA_SO_SANH} sản phẩm.`;
    document.querySelector('#cmp-open').disabled = n < 2;
    document.querySelector('#cmp-open').style.opacity = n < 2 ? '0.5' : '1';

    // Ô tick trong hộp thoại gợi ý: tick nếu sản phẩm còn đang được chọn, không thì bỏ tick
    gy.ketQua.querySelectorAll('input[data-gy-id]').forEach(cb => {
        cb.checked = state.chon.has(cb.dataset.gyId);
    });

    // Hộp "Có gì mới": đồng bộ ô tick và dòng nhắc (hộp thoại che thanh so sánh nên cần nhắc)
    elMoiDs.querySelectorAll('input[data-moi-id]').forEach(cb => {
        cb.checked = state.chon.has(cb.dataset.moiId);
    });
    document.querySelector('#moi-chon').textContent = n
        ? `Đã chọn ${n}/${TOI_DA_SO_SANH} sản phẩm. Đóng hộp thoại này để bấm So sánh.`
        : '';
}

/* Mảng chữ -> danh sách gạch đầu dòng HTML */
function listHtml(arr) {
    return '<ul>' + arr.map(t => `<li>${t}</li>`).join('') + '</ul>';
}

/* Ghi một lần so sánh vào lịch sử; so sánh lại đúng bộ đó thì đưa lên đầu */
function luuLichSu(ids) {
    const khoa = a => [...a].sort().join('|');
    state.lichSu = [ids, ...state.lichSu.filter(a => khoa(a) !== khoa(ids))].slice(0, TOI_DA_LICH_SU);
    ghiLuu('lichSuSoSanh', state.lichSu);
    veLichSu();
}

/* Bảng lịch sử. Chọn chip loại nào thì chỉ hiện lần so sánh có nhạc cụ loại đó */
function veLichSu() {
    const el = document.querySelector('#ls-noi-dung');
    if (trangThaiTai !== 'xong') {
        el.innerHTML = `<p class="g-mota">${THONG_BAO_TAI[trangThaiTai]}</p>`;
        return;
    }
    const dong = state.lichSu
        .map(ids => ids.map(layNhacCu).filter(Boolean))        // bỏ sản phẩm đã xóa khỏi bảng
        .filter(ds => ds.length >= 2)
        .filter(ds => state.loai === 'tat-ca' || ds.some(x => x.loai === state.loai));

    if (!dong.length) {
        el.innerHTML = '<p class="g-mota">Chưa có lần so sánh nào ở mục này.</p>';
        return;
    }
    const cot = [...Array(TOI_DA_SO_SANH).keys()];
    el.innerHTML = `
        <div class="history-wrap">
            <table class="history-table">
                <thead><tr>${cot.map(i => `<th>Nhạc cụ ${i + 1}</th>`).join('')}<th class="history-action"></th></tr></thead>
                <tbody>${dong.map(ds => `<tr>${cot.map(i => `<td>${ds[i] ? ds[i].ten : '—'}</td>`).join('')}
                    <td class="history-action"><button type="button" class="btn" data-xem="${ds.map(x => x.id).join('|')}">So sánh</button></td></tr>`).join('')}</tbody>
            </table>
        </div>`;
    catLichSu();
}

/* Giới hạn chiều cao bảng lịch sử vừa đúng SO_DONG_LICH_SU dòng */
function catLichSu() {
    const khung = document.querySelector('.history-wrap');
    if (!khung) return;
    const hang = [...khung.querySelectorAll('tbody tr')];
    if (hang.length <= SO_DONG_LICH_SU) return;
    const cao = hang.slice(0, SO_DONG_LICH_SU)
        .reduce((tong, tr) => tong + tr.offsetHeight, khung.querySelector('thead').offsetHeight);
    khung.style.maxHeight = cao + 2 + 'px';
}

/* Dựng bảng so sánh và mở hộp thoại. Muốn thêm/bớt dòng trong bảng thì sửa mảng "dong" */
function moSoSanh(idsCu) {
    const tuLichSu = Array.isArray(idsCu);      // mở lại từ lịch sử hay từ thanh so sánh
    const ds = (tuLichSu ? idsCu : [...state.chon]).map(layNhacCu).filter(Boolean);
    if (ds.length < 2) return;
    if (!tuLichSu) luuLichSu(ds.map(x => x.id));

    const dong = [
        ['Loại',          x => LOAI[x.loai].ten],
        ['Dòng đàn',      x => x.nhanh],
        ['Thương hiệu',   x => x.hang],
        ['Giá tham khảo', x => `<span class="price">${formatGia(x.gia)}</span>`],
        ['Màu sắc',       x => x.mau.length ? `<span class="mau">${x.mau.map(veMau).join('')}</span>` : '—'],
        ['Ưu điểm',       x => listHtml(x.uu)],
        ['Nhược điểm',    x => listHtml(x.nhuoc)],
        ['Phù hợp với',   x => x.phuHop || '—'],
        ['',              x => nutNoiBan(x)]
    ];

    elBody.innerHTML = `
        <table class="cmp-table">
            <thead><tr><th class="cmp-corner">Thông số</th>${ds.map(x => `<th><div class="cmp-pic">${x.anh ? `<img src="${x.anh}" alt="${x.ten}">` : `<span aria-hidden="true">${LOAI[x.loai].icon}</span>`}</div>${x.ten}</th>`).join('')}</tr></thead>
            <tbody>
                ${dong.map(([nhan, fn]) => `<tr><th scope="row">${nhan}</th>${ds.map(x => `<td>${fn(x)}</td>`).join('')}</tr>`).join('')}
            </tbody>
        </table>
    `;
    moHopThoai('So sánh nhạc cụ', false);
}

/* =====================================================
   7. BỘ LỌC GỢI Ý (hộp thoại mở từ ô nổi)
   Thứ tự lọc: Loại -> Dòng đàn -> Thương hiệu -> Khoảng giá
   ===================================================== */

/* Gom các phần tử của hộp thoại gợi ý vào một chỗ cho dễ gọi: gy.loai, gy.nhanh... */
const gy = {
    dialog:    document.querySelector('#gy-dialog'),
    form:      document.querySelector('#form-goi-y'),
    loai:      document.querySelector('#gy-loai'),
    nhanh:     document.querySelector('#gy-nhanh'),
    hang:      document.querySelector('#gy-hang'),
    tu:        document.querySelector('#gy-tu'),
    den:       document.querySelector('#gy-den'),
    ketQua:    document.querySelector('#gy-ket-qua')
};

/* Đổ danh sách lựa chọn vào một ô <select>; nhanDau là dòng đầu (ví dụ "Tất cả nhánh") */
function dienOption(sel, ds, nhanDau) {
    sel.innerHTML = `<option value="">${nhanDau}</option>`
        + ds.map(v => `<option value="${v}">${v}</option>`).join('');
}

/* Ô Thương hiệu: chọn loại thì hiện hãng của loại đó (HANG), chưa chọn thì hiện hãng của tất cả loại */
function capNhatHang() {
    const loai = gy.loai.value;
    const ds = loai
        ? HANG[loai]
        : duyNhat(Object.values(HANG).flat()).sort((a, b) => a.localeCompare(b, 'vi'));
    dienOption(gy.hang, ds, 'Tất cả thương hiệu');
}

/* Ô Nhánh: lấy từ NHANH theo loại đang chọn; chưa chọn loại thì khóa ô này */
function capNhatNhanh() {
    const loai = gy.loai.value;
    dienOption(gy.nhanh, loai ? NHANH[loai] : [], loai ? 'Tất cả dòng đàn' : 'Chọn loại trước');
    gy.nhanh.disabled = !loai;
    capNhatHang();
}

/* Đổ danh sách loại vào ô Loại nhạc cụ (chạy 1 lần lúc mở trang) */
function khoiTaoGoiY() {
    gy.loai.innerHTML = '<option value="">Chưa biết (mỗi loại một gợi ý)</option>'
        + Object.keys(LOAI).map(k => `<option value="${k}">${LOAI[k].icon} ${LOAI[k].ten}</option>`).join('');
    capNhatNhanh();
}

/* Bấm "Gợi ý cho mình": lọc theo các ô đã chọn rồi hiện kết quả.
   Quy tắc: không chọn loại thì mỗi loại 1 sản phẩm; có chọn loại thì hiện tất cả sản phẩm khớp, xếp theo tên A-Z */
function timGoiY(e) {
    e.preventDefault();
    if (trangThaiTai !== 'xong') {
        gy.ketQua.innerHTML = `<p class="gy-note">${THONG_BAO_TAI[trangThaiTai]}</p>`;
        return;
    }
    const loai  = gy.loai.value;
    const nhanh = gy.nhanh.value;
    const hang  = gy.hang.value;
    const tu    = Number(gy.tu.value) || 0;               // trống = 0
    const den   = Number(gy.den.value) || Infinity;       // trống = không giới hạn
    const coKhoang = tu > 0 || den !== Infinity;

    if (tu > den) {
        gy.ketQua.innerHTML = '<p class="gy-note">Giá "Từ" đang lớn hơn giá "Đến". Bạn kiểm tra lại giúp mình nhé.</p>';
        return;
    }

    const khop = (x, kiemNganSach) =>
        (!loai  || x.loai === loai) &&
        (!nhanh || x.nhanh === nhanh) &&
        (!hang  || x.hang === hang) &&
        (!kiemNganSach || (x.gia >= tu && x.gia <= den));

    const ds = nhacCu.filter(x => khop(x, true)).sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));

    if (ds.length === 0) {
        const vuot = nhacCu.filter(x => khop(x, false)).sort((a, b) => a.gia - b.gia)[0];
        gy.ketQua.innerHTML = `<p class="gy-note">Chưa có sản phẩm nào khớp các điều kiện này.${
            vuot
                ? ` Sản phẩm gần nhất nhưng nằm ngoài khoảng giá: <b>${vuot.ten}</b> (${formatGia(vuot.gia)}).`
                : ' Dòng đàn này đang được cập nhật thêm. Bạn thử bỏ bớt một điều kiện nhé.'
        }</p>`;
        return;
    }

    // Có chọn loại: hiện tất cả sản phẩm khớp (đã xếp tên A-Z).
    // Chưa chọn loại: mỗi loại lấy 1 sản phẩm (sản phẩm đứng đầu theo tên A-Z).
    const goiY = loai
        ? ds
        : Object.keys(LOAI).map(k => ds.find(x => x.loai === k)).filter(Boolean);

    gy.ketQua.innerHTML = goiY.map(x => {
        const ly = [x.hang, x.nhanh, x.moTa].filter(Boolean);
        if (coKhoang) ly.push('Nằm trong khoảng giá bạn chọn');
        return `
            <article class="gy-item" data-nhan-id="${x.id}">
                ${stickerNhan(x)}
                <div class="gy-icon" aria-hidden="true">${LOAI[x.loai].icon}</div>
                <div class="gy-body">
                    <h3>${x.ten} <span class="gy-gia">${formatGia(x.gia)}</span></h3>
                    <p>${ly.join(' · ')}</p>
                </div>
                <div class="gy-actions">
                    ${veTim(x)}
                    <button type="button" class="btn" data-chi-tiet="${x.id}">Xem chi tiết</button>
                    <label class="cmp"><input type="checkbox" data-gy-id="${x.id}" ${state.chon.has(x.id) ? 'checked' : ''}> So sánh</label>
                </div>
            </article>
        `;
    }).join('') + '<p class="gy-note">Gợi ý tự động dựa trên danh sách sản phẩm của trang, chỉ mang tính tham khảo.</p>';

    gy.ketQua.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* =====================================================
   8. SỰ KIỆN
   ===================================================== */

/* Gõ vào ô tìm kiếm */
document.querySelector('#o-tim').addEventListener('input', e => {
    state.tuKhoa = e.target.value;
    state.trang = 1;
    render();
    // Ô tìm nằm trên header: đang ở chỗ khác thì cuộn về danh sách để thấy kết quả
    const top = elTraCuu.getBoundingClientRect().top;
    if (state.tuKhoa && (top < 0 || top > 150)) elTraCuu.scrollIntoView();
});

/* Đổi cách sắp xếp */
document.querySelector('#sap-xep').addEventListener('change', e => {
    state.sapXep = e.target.value;
    state.trang = 1;
    render();
});

/* Bấm chip: đổi loại, vẽ lại chip + danh sách + cẩm nang + lịch sử */
elChips.addEventListener('click', e => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.loai = btn.dataset.loai;
    state.trang = 1;
    veChips();
    render();
    veHuongDan();
    veLichSu();
});

/* Nút "Yêu thích" cạnh chip */
elLocTim.addEventListener('click', () => {
    state.chiYeuThich = !state.chiYeuThich;
    state.trang = 1;
    render();
});

/* Bấm trái tim (ở thẻ hoặc trong kết quả gợi ý) */
document.addEventListener('click', e => {
    const nut = e.target.closest('[data-tim]');
    if (!nut) return;
    const id = nut.dataset.tim;
    if (!state.yeuThich.delete(id)) state.yeuThich.add(id);
    ghiLuu('yeuThich', [...state.yeuThich]);
    document.querySelectorAll('[data-tim]').forEach(b => b.setAttribute('aria-pressed', state.yeuThich.has(b.dataset.tim)));
    if (state.chiYeuThich) render(); else veNutYeuThich();
});

/* Bấm số trang */
elPhanTrang.addEventListener('click', e => {
    const nut = e.target.closest('[data-trang]');
    if (!nut) return;
    state.trang = Number(nut.dataset.trang);
    render();
    elTraCuu.scrollIntoView();
});

/* Tick ô "So sánh" ở thẻ sản phẩm (tối đa TOI_DA_SO_SANH sản phẩm) */
elDanhSach.addEventListener('change', e => {
    const cb = e.target.closest('input[type="checkbox"][data-id]');
    if (!cb) return;
    const id = cb.dataset.id;
    if (cb.checked) {
        if (state.chon.size >= TOI_DA_SO_SANH) {
            cb.checked = false;
            elText.textContent = `Chỉ so sánh được tối đa ${TOI_DA_SO_SANH} sản phẩm. Hãy bỏ bớt một cái.`;
            elBar.hidden = false;
            return;
        }
        state.chon.add(id);
    } else {
        state.chon.delete(id);
    }
    capNhatThanhSoSanh();
});

/* Thanh so sánh + hộp thoại so sánh */
document.querySelector('#cmp-open').addEventListener('click', moSoSanh);
document.querySelector('#cmp-clear').addEventListener('click', () => {
    state.chon.clear();
    capNhatThanhSoSanh();
    render();
});
document.querySelector('#cmp-close').addEventListener('click', () => elDialog.close());
elDialog.addEventListener('click', e => {
    if (e.target === elDialog) elDialog.close();   // bấm ra ngoài thì đóng
});

/* Hộp thoại bộ lọc gợi ý: mở, đóng, đổi loại thì cập nhật nhánh/hãng, gửi form, đặt lại */
document.querySelector('#gy-open').addEventListener('click', () => gy.dialog.showModal());
document.querySelector('#gy-close').addEventListener('click', () => gy.dialog.close());
gy.dialog.addEventListener('click', e => {
    if (e.target === gy.dialog) gy.dialog.close();
});
gy.loai.addEventListener('change', capNhatNhanh);
gy.form.addEventListener('submit', timGoiY);
document.querySelector('#gy-reset').addEventListener('click', () => {
    gy.form.reset();
    capNhatNhanh();
    gy.ketQua.innerHTML = '';
});

/* Menu ☰ (chỉ hiện trên điện thoại) */
const elTraCuu = document.querySelector('#tra-cuu');
const btnMenu = document.querySelector('#menu-toggle');
const elNav = document.querySelector('#main-nav');
btnMenu.addEventListener('click', () => {
    const mo = elNav.classList.toggle('open');
    btnMenu.setAttribute('aria-expanded', mo);
});
elNav.addEventListener('click', e => {
    if (e.target.closest('a, .nav-btn')) {
        elNav.classList.remove('open');
        btnMenu.setAttribute('aria-expanded', 'false');
    }
});

/* Tick "So sánh" trong kết quả gợi ý: đóng hộp thoại, về danh sách với chip loại đó */
gy.ketQua.addEventListener('change', e => {
    const cb = e.target.closest('input[data-gy-id]');
    if (!cb) return;
    const x = layNhacCu(cb.dataset.gyId);

    if (!cb.checked) {                       // bỏ tick: chỉ bỏ khỏi danh sách so sánh
        state.chon.delete(x.id);
        capNhatThanhSoSanh();
        render();
        return;
    }
    if (state.chon.size >= TOI_DA_SO_SANH) {
        cb.checked = false;
        gy.ketQua.insertAdjacentHTML('afterbegin',
            `<p class="gy-note">Chỉ so sánh được tối đa ${TOI_DA_SO_SANH} sản phẩm. Hãy đóng hộp thoại và bỏ bớt một sản phẩm.</p>`);
        return;
    }
    state.chon.add(x.id);
    state.loai = x.loai;                     // về trang chủ với chip của loại này
    state.tuKhoa = '';
    state.chiYeuThich = false;
    document.querySelector('#o-tim').value = '';
    // Mở đúng trang có sản phẩm vừa chọn
    state.trang = Math.floor(locVaSapXep().findIndex(p => p.id === x.id) / SO_THE_MOI_TRANG) + 1;
    gy.dialog.close();
    veChips();
    render();
    veHuongDan();
    veLichSu();
    capNhatThanhSoSanh();
    elTraCuu.scrollIntoView({ behavior: 'smooth' });
});

/* Nút "So sánh" trong bảng lịch sử: mở lại bảng so sánh của lần đó */
document.querySelector('#ls-noi-dung').addEventListener('click', e => {
    const nut = e.target.closest('[data-xem]');
    if (nut) moSoSanh(nut.dataset.xem.split('|'));
});

/* Thanh so sánh cao bao nhiêu thì đẩy các nút nổi lên bấy nhiêu */
new ResizeObserver(() => {
    document.documentElement.style.setProperty('--cmp-h', elBar.offsetHeight + 'px');
}).observe(elBar);

/* Đổi cỡ cửa sổ thì tính lại chiều cao bảng lịch sử */
window.addEventListener('resize', veLichSu);

/* Nút lên đầu trang */
const btnLen = document.querySelector('#to-top');
window.addEventListener('scroll', () => {
    btnLen.hidden = window.scrollY < 400;
}, { passive: true });
btnLen.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* =====================================================
   9. CÓ GÌ MỚI + CẬP NHẬT
   - Mác "Mới" / "Cập nhật" trên thẻ sản phẩm: mỗi trình duyệt nhớ (localStorage, khóa "daDoc") mỗi sản phẩm
     đã thấy ở ngày capNhat nào. Chưa từng thấy = "Mới". capNhat mới hơn lần đã thấy = "Cập nhật".
     Mác mất khi bấm "Xem chi tiết" sản phẩm đó hoặc bấm "Đánh dấu tất cả đã đọc".
   - Người xem vào lần đầu: lưu lại trạng thái hiện tại, không có mác, không chấm đỏ, hộp "Có gì mới" để trống.
   - Chấm đỏ chỉ nằm trên 2 nút "Có gì mới" và "Cập nhật" (và nút ☰ trên điện thoại).
   - Hộp "Cập nhật": đọc file UPDATE.md, hiện phần "Cho người xem" của từng phiên bản.
   ===================================================== */
const moi = {
    dialog: document.querySelector('#moi-dialog'),
    ds:     document.querySelector('#moi-ds'),
    nutDoc: document.querySelector('#moi-doc-het')
};
const elMoiDs = moi.ds;
const cn = {
    dialog:  document.querySelector('#cn-dialog'),
    ds:      document.querySelector('#cn-ds'),
    chiTiet: document.querySelector('#cn-chi-tiet'),
    nutDoc:  document.querySelector('#cn-doc-het')
};

/* 2026-12-19 -> "19/12/2026" */
function ngayVi(s) {
    return new Date(s).toLocaleDateString('vi-VN', { timeZone: 'UTC' });
}

/* Sản phẩm này đang có mác gì với người xem: 'Mới', 'Cập nhật' hoặc '' (đã đọc) */
function nhan(x) {
    if (trangThaiTai !== 'xong') return '';
    if (!state.daDoc.has(x.id)) return 'Mới';
    return x.capNhat > state.daDoc.get(x.id) ? 'Cập nhật' : '';
}

/* HTML mác dán ở góc thẻ (rỗng nếu đã đọc) */
function stickerNhan(x) {
    const n = nhan(x);
    return n ? `<span class="sticker ${n === 'Mới' ? 'sticker-moi' : 'sticker-cn'}">${n}</span>` : '';
}

/* Đọc / ghi danh sách "id|ngày" trong trình duyệt */
function luuDaDoc() {
    ghiLuu('daDoc', [...state.daDoc].map(([id, ngay]) => id + '|' + ngay));
}
function khoiTaoDaDoc() {
    state.lanDau = !coLuu('daDoc');
    state.daDoc = new Map(docLuu('daDoc').map(t => {
        const i = t.lastIndexOf('|');
        return [t.slice(0, i), t.slice(i + 1)];
    }));
    if (state.lanDau) {                       // lần đầu: coi như đã thấy hết những gì đang có
        nhacCu.forEach(x => state.daDoc.set(x.id, x.capNhat));
        luuDaDoc();
    }
}

/* Gỡ mác ở mọi nơi đang hiện (trang chủ, gợi ý, Có gì mới) mà không vẽ lại cả danh sách */
function capNhatMac() {
    document.querySelectorAll('[data-nhan-id]').forEach(el => {
        const x = layNhacCu(el.dataset.nhanId);
        if (x && !nhan(x)) {
            el.querySelectorAll('.sticker').forEach(s => s.remove());
            el.classList.add('da-doc');
        }
    });
}

/* Đánh dấu đã đọc một số sản phẩm */
function danhDauDaDoc(ids) {
    ids.forEach(id => {
        const x = layNhacCu(id);
        if (x) state.daDoc.set(id, x.capNhat);
    });
    luuDaDoc();
    capNhatMac();
    veChamDo();
}

/* Chấm đỏ: chỉ trên nút "Có gì mới", "Cập nhật" và nút ☰ */
function veChamDo() {
    const coMoi = nhacCu.some(x => nhan(x));
    const coBan = state.phienBan.some(p => !state.daDocPB.has(p.ver));
    document.querySelector('#moi-open .cham-do').hidden = !coMoi;
    document.querySelector('#cn-open .cham-do').hidden = !coBan;
    document.querySelector('.menu-toggle .cham-do').hidden = !(coMoi || coBan);
    moi.nutDoc.disabled = !coMoi;
    cn.nutDoc.disabled = !coBan;
}

/* --- Hộp "Có gì mới" --- */

/* Danh sách hiện trong hộp: các sản phẩm có capNhat mới nhất + các sản phẩm chưa đọc.
   Xếp theo loại, trong loại theo tên A-Z. Người xem lần đầu: để trống */
function dsCoGiMoi() {
    if (state.lanDau || trangThaiTai !== 'xong') return [];
    const ngayMoiNhat = nhacCu.map(x => x.capNhat).filter(Boolean).sort().pop();
    const thuTu = Object.keys(LOAI);
    return nhacCu
        .filter(x => nhan(x) || (ngayMoiNhat && x.capNhat === ngayMoiNhat))
        .sort((a, b) => thuTu.indexOf(a.loai) - thuTu.indexOf(b.loai) || a.ten.localeCompare(b.ten, 'vi'));
}

function veCoGiMoi() {
    if (trangThaiTai !== 'xong') {
        moi.ds.innerHTML = `<p class="gy-note">${THONG_BAO_TAI[trangThaiTai]}</p>`;
        return;
    }
    const ds = dsCoGiMoi();
    moi.ds.innerHTML = ds.length ? ds.map(x => {
        const thumb = x.anh ? `<img src="${x.anh}" alt="">` : `<span aria-hidden="true">${LOAI[x.loai].icon}</span>`;
        return `
            <article class="gy-item moi-item${nhan(x) ? '' : ' da-doc'}" data-nhan-id="${x.id}">
                ${stickerNhan(x)}
                <div class="moi-thumb">${thumb}</div>
                <div class="gy-body">
                    <h3>${x.ten}</h3>
                    <p>${[LOAI[x.loai].ten, x.hang, x.moTa].filter(Boolean).join(' · ')}</p>
                </div>
                <div class="gy-actions">
                    ${veTim(x)}
                    <button type="button" class="btn" data-chi-tiet="${x.id}">Xem chi tiết</button>
                    <label class="cmp"><input type="checkbox" data-moi-id="${x.id}" ${state.chon.has(x.id) ? 'checked' : ''}> So sánh</label>
                </div>
            </article>`;
    }).join('') : '<p class="gy-note">Chưa có gì mới. Khi có nhạc cụ mới hoặc thông tin được cập nhật, bạn sẽ thấy ở đây.</p>';
    capNhatThanhSoSanh();
}

/* Vào web mà có mục chưa đọc thì tự mở "Có gì mới", nhưng chỉ một lần cho mỗi đợt thay đổi */
function moTuDongCoGiMoi() {
    if (state.lanDau) return;
    const chuaDoc = nhacCu.filter(x => nhan(x));
    if (!chuaDoc.length) return;
    const dauVan = chuaDoc.map(x => x.id + '|' + x.capNhat).sort().join(';');
    let cu = '';
    try { cu = localStorage.getItem('daTuMo') || ''; } catch { /* bỏ qua */ }
    if (cu === dauVan) return;
    try { localStorage.setItem('daTuMo', dauVan); } catch { /* bỏ qua */ }
    veCoGiMoi();
    moi.dialog.showModal();
}

document.querySelector('#moi-open').addEventListener('click', () => {
    veCoGiMoi();
    moi.dialog.showModal();
    moi.dialog.scrollTop = 0;
});
document.querySelector('#moi-close').addEventListener('click', () => moi.dialog.close());
moi.dialog.addEventListener('click', e => {
    if (e.target === moi.dialog) moi.dialog.close();
});
moi.nutDoc.addEventListener('click', () => danhDauDaDoc(nhacCu.map(x => x.id)));

/* Tick "So sánh" trong hộp "Có gì mới": chỉ thêm/bỏ khỏi danh sách so sánh, hộp thoại vẫn mở */
moi.ds.addEventListener('change', e => {
    const cb = e.target.closest('input[data-moi-id]');
    if (!cb) return;
    if (cb.checked) {
        if (state.chon.size >= TOI_DA_SO_SANH) {
            cb.checked = false;
            document.querySelector('#moi-chon').textContent = `Chỉ so sánh được tối đa ${TOI_DA_SO_SANH} sản phẩm. Hãy đóng hộp thoại và bỏ bớt một sản phẩm.`;
            return;
        }
        state.chon.add(cb.dataset.moiId);
    } else {
        state.chon.delete(cb.dataset.moiId);
    }
    capNhatThanhSoSanh();
    render();                                 // thẻ ngoài trang chủ cũng đồng bộ ô tick
});

/* --- Hộp "Cập nhật" (đọc từ UPDATE.md) --- */

/* Chữ kiểu markdown đơn giản (**đậm**, `mã`, dòng "- ") -> HTML. Dòng chỉ có **chữ đậm** thành tiêu đề nhỏ */
function mdSangHtml(md) {
    const inline = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>');
    let html = '', moDs = false;
    md.split(/\r?\n/).forEach(dong => {
        const t = dong.trim();
        const li = t.match(/^[-*]\s+(.*)$/);
        if (li) {
            if (!moDs) { html += '<ul>'; moDs = true; }
            html += `<li>${inline(li[1])}</li>`;
            return;
        }
        if (moDs) { html += '</ul>'; moDs = false; }
        if (!t) return;
        const tieuDe = t.match(/^\*\*([^*]+)\*\*:?$/);
        html += tieuDe ? `<h4>${inline(tieuDe[1])}</h4>` : `<p>${inline(t)}</p>`;
    });
    return html + (moDs ? '</ul>' : '');
}

/* Tách UPDATE.md thành các phiên bản. Tiêu đề phải dạng "## Version 1.0 - 2026-12-20".
   Chỉ lấy phần dưới "### Cho người xem" của mỗi phiên bản */
function docNhatKy(text) {
    const re = /^## Version\s+(\d+(?:\.\d+)*)\s*[-–—]\s*(\d{4}-\d{2}-\d{2})\s*$/gm;
    const moc = [...text.matchAll(re)];
    return moc.map((m, i) => {
        const khoi = text.slice(m.index + m[0].length, i + 1 < moc.length ? moc[i + 1].index : text.length);
        const phan = khoi.split(/^### /m).find(t => t.startsWith('Cho người xem'));
        const noiDung = phan ? phan.replace(/^[^\n]*\n?/, '') : '';
        return { ver: m[1], ngay: m[2], html: mdSangHtml(noiDung) };
    });
}

async function taiNhatKy() {
    try {
        const res = await fetch('UPDATE.md', { cache: 'no-store' });
        if (!res.ok) throw new Error('Mã lỗi ' + res.status);
        state.phienBan = docNhatKy(await res.text());
        if (!state.phienBan.length) throw new Error('Không thấy phiên bản nào trong UPDATE.md');
        state.nhatKy = 'xong';
        state.pbChon = state.phienBan[0].ver;
        const lanDauPB = !coLuu('daDocPB');
        state.daDocPB = new Set(docLuu('daDocPB'));
        if (lanDauPB) {                       // lần đầu: coi như đã đọc các bản hiện có, không chấm đỏ
            state.phienBan.forEach(p => state.daDocPB.add(p.ver));
            ghiLuu('daDocPB', [...state.daDocPB]);
        }
        document.querySelector('#foot-ver').textContent = ' · v' + state.phienBan[0].ver;
    } catch (loi) {
        console.warn('Không tải được UPDATE.md:', loi);
        state.nhatKy = 'loi';
    }
    veChamDo();
    if (cn.dialog.open) veNhatKy();
}

function veNhatKy() {
    if (state.nhatKy !== 'xong') {
        cn.ds.innerHTML = '';
        cn.chiTiet.innerHTML = `<p class="gy-note">${state.nhatKy === 'dang-tai'
            ? 'Đang tải nhật ký cập nhật...'
            : 'Chưa tải được nhật ký cập nhật. Mục này chỉ xem được khi web đã được đăng lên mạng.'}</p>`;
        return;
    }
    cn.ds.innerHTML = state.phienBan.map(p => `
        <button type="button" class="cn-item${p.ver === state.pbChon ? ' active' : ''}" data-pb="${p.ver}">
            <b>Version ${p.ver}</b><small>${ngayVi(p.ngay)}</small>
            ${state.daDocPB.has(p.ver) ? '' : '<span class="sticker sticker-moi">Mới</span>'}
        </button>`).join('');
    const p = state.phienBan.find(v => v.ver === state.pbChon) || state.phienBan[0];
    cn.chiTiet.innerHTML = `<h3>Version ${p.ver}</h3><p class="cn-ngay">${ngayVi(p.ngay)}</p>`
        + (p.html || '<p class="gy-note">Bản này chưa có ghi chú.</p>');
}

function danhDauDaDocPB(vers) {
    vers.forEach(v => state.daDocPB.add(v));
    ghiLuu('daDocPB', [...state.daDocPB]);
    veNhatKy();
    veChamDo();
}

document.querySelector('#cn-open').addEventListener('click', () => {
    veNhatKy();
    cn.dialog.showModal();
    cn.dialog.scrollTop = 0;
});
document.querySelector('#cn-close').addEventListener('click', () => cn.dialog.close());
cn.dialog.addEventListener('click', e => {
    if (e.target === cn.dialog) cn.dialog.close();
});
cn.ds.addEventListener('click', e => {
    const nut = e.target.closest('[data-pb]');
    if (!nut) return;
    state.pbChon = nut.dataset.pb;
    danhDauDaDocPB([nut.dataset.pb]);         // bấm vào một bản = đã đọc bản đó
});
cn.nutDoc.addEventListener('click', () => danhDauDaDocPB(state.phienBan.map(p => p.ver)));

/* =====================================================
   10. KHỞI ĐỘNG (chạy khi mở trang, tải sản phẩm từ Google Sheets)
   ===================================================== */

/* Hiện ngày cập nhật */
const elNgay = document.querySelector('#ngay-cap-nhat');
function hienNgay(s) {
    elNgay.dateTime = s;
    elNgay.textContent = new Date(s).toLocaleDateString('vi-VN', { timeZone: 'UTC' });
}
hienNgay(NGAY_CAP_NHAT);   // ngày dự phòng, dùng khi Sheets chưa có cột capNhat

/* Dựng giao diện lần đầu */
khoiTaoGoiY();
veChips();
render();
veHuongDan();
veLichSu();
capNhatThanhSoSanh();

/* Tải sản phẩm từ Google Sheets rồi vẽ lại danh sách */
async function taiDuLieu() {
    try {
        const res = await fetch(LINK_BANG, { cache: 'no-store' });
        if (!res.ok) throw new Error('Mã lỗi ' + res.status);
        nhacCu = taoDanhSach(docCSV(await res.text()));
        if (nhacCu.length === 0) throw new Error('Bảng không có sản phẩm hợp lệ');
        trangThaiTai = 'xong';
        const ngay = nhacCu.map(x => x.capNhat).filter(s => /^\d{4}-\d{2}-\d{2}$/.test(s)).sort().pop();
        if (ngay) hienNgay(ngay);
        khoiTaoDaDoc();                          // phải chạy trước render() để mác Mới/Cập nhật đúng
    } catch (loi) {
        console.error('Không tải được dữ liệu:', loi);
        trangThaiTai = 'loi';
    }
    render();
    veLichSu();
    veChamDo();
    moTuDongCoGiMoi();
}
taiDuLieu();
taiNhatKy();
