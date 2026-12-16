/* =====================================================================
   SCRIPT.JS - Nhạc Cụ Của Tôi
   ---------------------------------------------------------------------
   MỤC LỤC (tìm bằng Ctrl+F theo số mục, ví dụ "1."):
   1. DỮ LIỆU: thêm / sửa sản phẩm, loại, nhánh, thương hiệu, chữ trên nút
   2. NỘI DUNG phần "Cách chọn mua" (HUONG_DAN)
   3. TRẠNG THÁI của trang (state)
   4. HÀM TIỆN ÍCH (bỏ dấu, định dạng giá, lọc + sắp xếp)
   5. VẼ GIAO DIỆN (thẻ sản phẩm, chip, danh sách, phần Cách chọn mua)
   6. SO SÁNH (thanh dưới đáy + bảng so sánh)
   7. GỢI Ý NHANH (hộp thoại bộ lọc nhiều bước)
   8. SỰ KIỆN (bấm, gõ, chọn...)
   9. KHỞI ĐỘNG (chạy khi mở trang)
   ===================================================================== */


/* =====================================================
   1. DỮ LIỆU: đây là chỗ bạn sửa để thêm/sửa sản phẩm
   - gia: số nguyên (không dấu chấm, không chữ)
   - loai: phải trùng một khóa trong LOAI bên dưới
   - nhanh: nhánh của loại, ghi trùng tên trong NHANH (bên dưới)
   - hang: thương hiệu, ghi trùng tên trong HANG (bên dưới)
   - tinhTrang: 'Mới' hoặc 'Đã qua sử dụng'
   - anh: link ảnh sản phẩm; để "" thì dùng biểu tượng mặc định
   - link: link affiliate của bạn (đang để "#" là link giữ chỗ)
   LƯU Ý: giá và thông tin bên dưới là DỮ LIỆU MẪU, hãy đối chiếu
   với trang bán thật trước khi đăng.
   ===================================================== */

/* Ngày hiện ở dòng "Giá và thông tin cập nhật lần cuối". Định dạng NĂM-THÁNG-NGÀY */
const NGAY_CAP_NHAT = '2026-12-15';   // chỉ sửa ngày này khi bạn thực sự kiểm tra lại giá

/* Chữ trên nút dẫn sang sàn bán */
const CHU_NUT_MUA = 'Chi tiết';      // dùng ở thẻ, bảng so sánh, kết quả gợi ý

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

/* DANH SÁCH SẢN PHẨM: muốn thêm sản phẩm thì copy nguyên một khối { ... }, đổi nội dung, nhớ có dấu phẩy giữa các khối */
const nhacCu = [
    /* ---------- PIANO ---------- */
    {
        id: 'casio-cdps110', ten: 'Casio CDP-S110', loai: 'piano', nhanh: 'Portable Digital Piano', hang: 'Casio', tinhTrang: 'Mới', gia: 10500000,
        moTa: 'Piano điện 88 phím có búa, thiết kế mỏng nhẹ, hợp người mới học nghiêm túc.',
        uu: ['88 phím có búa', 'Mỏng nhẹ, tiết kiệm chỗ'],
        nhuoc: ['Cần mua thêm chân đế và pedal'],
        anh: '', link: '#'
    },
    {
        id: 'yamaha-p45', ten: 'Yamaha P-45', loai: 'piano', nhanh: 'Portable Digital Piano', hang: 'Yamaha', tinhTrang: 'Mới', gia: 12900000,
        moTa: 'Piano điện 88 phím nổi tiếng, cảm giác phím tốt, âm piano tự nhiên.',
        uu: ['Phím nặng, cảm giác gần piano cơ', 'Thương hiệu uy tín, dễ bán lại'],
        nhuoc: ['Loa nhỏ, nên dùng tai nghe hoặc loa ngoài'],
        anh: '', link: '#'
    },
    {
        id: 'roland-fp10', ten: 'Roland FP-10', loai: 'piano', nhanh: 'Portable Digital Piano', hang: 'Roland', tinhTrang: 'Mới', gia: 15000000,
        moTa: 'Piano điện 88 phím của Roland, phím phản hồi nhanh, hỗ trợ kết nối ứng dụng học.',
        uu: ['Phím phản hồi nhanh, chính xác', 'Kết nối Bluetooth và ứng dụng học'],
        nhuoc: ['Giá cao hơn nhóm người mới'],
        anh: '', link: '#'
    },

    /* ---------- KEYBOARD ---------- */
    {
        id: 'casio-cts300', ten: 'Casio CT-S300', loai: 'keyboard', nhanh: 'Arranger Keyboard', hang: 'Casio', tinhTrang: 'Mới', gia: 4300000,
        moTa: 'Keyboard 61 phím gọn nhẹ, nhiều âm sắc, có thể chạy bằng pin.',
        uu: ['Nhẹ, gọn, chạy được bằng pin', 'Nhiều âm sắc để làm quen'],
        nhuoc: ['Phím nhỏ, chưa đủ cho học piano nghiêm túc'],
        anh: '', link: '#'
    },
    {
        id: 'yamaha-psre373', ten: 'Yamaha PSR-E373', loai: 'keyboard', nhanh: 'Arranger Keyboard', hang: 'Yamaha', tinhTrang: 'Mới', gia: 6900000,
        moTa: 'Keyboard 61 phím có phím cảm ứng lực, nhiều bài học tích hợp sẵn.',
        uu: ['Phím cảm ứng lực', 'Nhiều bài học và nhịp điệu'],
        nhuoc: ['Giá cao hơn nhóm phổ thông'],
        anh: '', link: '#'
    },

    /* ---------- VIOLIN ---------- */
    {
        id: 'stentor-student1', ten: 'Violin Stentor Student I 4/4', loai: 'violin', nhanh: 'Acoustic Violin', hang: 'Stentor', tinhTrang: 'Mới', gia: 3500000,
        moTa: 'Violin trọn bộ (đàn, vĩ, hộp) cho người mới bắt đầu, âm ổn so với tầm giá.',
        uu: ['Có sẵn vĩ và hộp đàn', 'Giá dễ tiếp cận'],
        nhuoc: ['Cần nhờ shop chỉnh đàn và lên dây ban đầu'],
        anh: '', link: '#'
    },
    {
        id: 'yamaha-v3ska', ten: 'Yamaha V3SKA 4/4', loai: 'violin', nhanh: 'Acoustic Violin', hang: 'Yamaha', tinhTrang: 'Mới', gia: 5500000,
        moTa: 'Violin Yamaha làm thủ công theo chuẩn, âm sáng và đều, hợp học lâu dài.',
        uu: ['Chất lượng gia công ổn định', 'Âm thanh tốt hơn dòng phổ thông'],
        nhuoc: ['Giá cao hơn nhóm người mới'],
        anh: '', link: '#'
    },

    /* ---------- GUITAR ---------- */
    {
        id: 'yamaha-f310', ten: 'Yamaha F310', loai: 'guitar', nhanh: 'Acoustic Guitar', hang: 'Yamaha', tinhTrang: 'Mới', gia: 2900000,
        moTa: 'Guitar acoustic nổi tiếng nhất cho người mới tập, âm thanh sáng, dễ đệm hát.',
        uu: ['Chất lượng ổn định, hãng uy tín', 'Dễ bán lại'],
        nhuoc: ['Không có EQ để cắm loa'],
        anh: '', link: '#'
    },
    {
        id: 'yamaha-c40', ten: 'Yamaha C40', loai: 'guitar', nhanh: 'Classical Guitar', hang: 'Yamaha', tinhTrang: 'Mới', gia: 2300000,
        moTa: 'Guitar classic dây nylon, êm tay, hợp học nhạc lý và độc tấu cơ bản.',
        uu: ['Dây nylon ít đau tay', 'Giá dễ tiếp cận'],
        nhuoc: ['Cần đàn rộng hơn, cần thời gian làm quen', 'Âm ít vang hơn acoustic'],
        anh: '', link: '#'
    },
    {
        id: 'fender-cd60s', ten: 'Fender CD-60S', loai: 'guitar', nhanh: 'Acoustic Guitar', hang: 'Fender', tinhTrang: 'Mới', gia: 4500000,
        moTa: 'Guitar acoustic mặt top gỗ nguyên tấm, âm dày và vang hơn dòng phổ thông.',
        uu: ['Mặt top gỗ nguyên tấm', 'Âm lượng lớn, tiếng đầy'],
        nhuoc: ['Giá cao hơn nhóm người mới'],
        anh: '', link: '#'
    },

    /* ---------- BASS ---------- */
    {
        id: 'yamaha-trbx174', ten: 'Yamaha TRBX174', loai: 'bass', nhanh: '4-String Bass', hang: 'Yamaha', tinhTrang: 'Mới', gia: 6500000,
        moTa: 'Bass điện 4 dây dễ chơi, cần đàn mỏng, hợp người mới vào ban nhạc.',
        uu: ['Nhẹ, cần đàn thoải mái', 'Âm thanh linh hoạt'],
        nhuoc: ['Cần mua thêm loa (amply) bass và dây cáp'],
        anh: '', link: '#'
    },
    {
        id: 'squier-affinity-pbass', ten: 'Squier Affinity Precision Bass', loai: 'bass', nhanh: '4-String Bass', hang: 'Squier', tinhTrang: 'Mới', gia: 8500000,
        moTa: 'Bass kiểu Precision kinh điển của Fender (dòng Squier), âm dày và chắc.',
        uu: ['Kiểu dáng và âm thanh kinh điển', 'Dễ nâng cấp linh kiện sau này'],
        nhuoc: ['Cần mua thêm loa (amply) bass và dây cáp', 'Hơi nặng hơn đàn người mới'],
        anh: '', link: '#'
    },

    /* ---------- TRỐNG ---------- */
    {
        id: 'alesis-nitro', ten: 'Alesis Nitro Mesh Kit', loai: 'trong', nhanh: 'Electronic Drum Kit', hang: 'Alesis', tinhTrang: 'Mới', gia: 10500000,
        moTa: 'Bộ trống điện tử mặt lưới, ít ồn, phù hợp tập trong nhà ở khu dân cư.',
        uu: ['Mặt lưới êm, ít ồn', 'Đầy đủ 8 mặt trống và 3 chũm chọe'],
        nhuoc: ['Cần không gian đặt khung trống'],
        anh: '', link: '#'
    },
    {
        id: 'yamaha-dtx402k', ten: 'Yamaha DTX402K', loai: 'trong', nhanh: 'Electronic Drum Kit', hang: 'Yamaha', tinhTrang: 'Mới', gia: 15500000,
        moTa: 'Bộ trống điện tử của Yamaha, cảm giác đánh tốt, có sẵn bài tập.',
        uu: ['Thương hiệu uy tín', 'Có sẵn bài tập hướng dẫn'],
        nhuoc: ['Giá cao hơn dòng phổ thông'],
        anh: '', link: '#'
    }
];

/* =====================================================
   2. NỘI DUNG PHẦN "CÁCH CHỌN MUA"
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
        moTa: 'Violin là đàn dây kéo vĩ, 4 dây. Đàn không có phím nên người chơi phải tự bấm đúng cao độ, vì vậy chọn đúng đàn và chỉnh đúng ngay từ đầu càng quan trọng.',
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

/* =====================================================
   3. TRẠNG THÁI CỦA TRANG
   Những thứ trang cần nhớ trong lúc người dùng thao tác
   ===================================================== */
const state = {
    tuKhoa: '',
    loai: 'tat-ca',
    sapXep: 'mac-dinh',
    chon: new Set()        // id các sản phẩm đang chọn để so sánh
};
const TOI_DA_SO_SANH = 3;   // số sản phẩm tối đa được so sánh cùng lúc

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
        return dungLoai && dungTen;
    });
    if (state.sapXep === 'gia-tang') ds.sort((a, b) => a.gia - b.gia);
    if (state.sapXep === 'gia-giam') ds.sort((a, b) => b.gia - a.gia);
    if (state.sapXep === 'ten')      ds.sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
    return ds;
}

/* =====================================================
   5. VẼ GIAO DIỆN
   ===================================================== */
const elDanhSach = document.querySelector('#danh-sach');
const elChips    = document.querySelector('#chips');
const elDem      = document.querySelector('#dem');

/* HTML của một thẻ sản phẩm. Muốn đổi cách thẻ hiển thị thì sửa ở đây (và CSS mục [6]) */
function veCard(x) {
    const media = x.anh
        ? `<img src="${x.anh}" alt="${x.ten}" loading="lazy">`
        : `<span aria-hidden="true">${LOAI[x.loai].icon}</span>`;
    const uu = x.uu.map(t => `<li class="plus">${t}</li>`).join('');
    const nhuoc = x.nhuoc.map(t => `<li class="minus">${t}</li>`).join('');
    const checked = state.chon.has(x.id) ? 'checked' : '';

    return `
        <article class="card">
            <div class="card-media">${media}<span class="badge">${LOAI[x.loai].ten}</span></div>
            <h3>${x.ten}</h3>
            <p class="meta">${x.nhanh}</p>
            <p class="desc">${x.moTa}</p>
            <ul class="pros">${uu}${nhuoc}</ul>
            <p class="price-row"><span class="price">${formatGia(x.gia)}</span><small>Giá tham khảo</small></p>
            <div class="card-actions">
                <a class="btn" href="${x.link}" target="_blank" rel="sponsored noopener noreferrer">${CHU_NUT_MUA}</a>
                <label class="cmp"><input type="checkbox" data-id="${x.id}" ${checked}> So sánh</label>
            </div>
        </article>
    `;
}

/* Vẽ hàng chip: Tất cả + từng loại, chip đang chọn có class "active" */
function veChips() {
    const tatCa = [{ key: 'tat-ca', ten: 'Tất cả' }]
        .concat(Object.keys(LOAI).map(k => ({ key: k, ten: LOAI[k].icon + ' ' + LOAI[k].ten })));
    elChips.innerHTML = tatCa.map(c => `
        <button type="button" class="chip ${state.loai === c.key ? 'active' : ''}"
                data-loai="${c.key}" aria-pressed="${state.loai === c.key}">${c.ten}</button>
    `).join('');
}

/* Vẽ lại danh sách thẻ + dòng "Hiển thị ... nhạc cụ". Gọi mỗi khi bộ lọc thay đổi */
function render() {
    const ds = locVaSapXep();
    elDem.textContent = `Hiển thị ${ds.length} / ${nhacCu.length} nhạc cụ`;
    elDanhSach.innerHTML = ds.length
        ? ds.map(veCard).join('')
        : `<div class="empty">Không tìm thấy nhạc cụ phù hợp. Thử đổi từ khóa hoặc chọn "Tất cả".</div>`;
}

/* Vẽ phần "Cách chọn mua" ở cuối trang theo chip đang chọn (nội dung lấy từ HUONG_DAN) */
function veHuongDan() {
    const elTieuDe = document.querySelector('#cc-tieu-de');
    const elNoiDung = document.querySelector('#cc-noi-dung');

    if (state.loai === 'tat-ca') {
        elTieuDe.textContent = 'Cách chọn mua cho người mới';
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
}

/* Mảng chữ -> danh sách gạch đầu dòng HTML */
function listHtml(arr) {
    return '<ul>' + arr.map(t => `<li>${t}</li>`).join('') + '</ul>';
}

/* Dựng bảng so sánh và mở hộp thoại. Muốn thêm/bớt dòng trong bảng thì sửa mảng "dong" */
function moSoSanh() {
    const ds = [...state.chon].map(layNhacCu);
    if (ds.length < 2) return;

    const dong = [
        ['Loại',          x => LOAI[x.loai].ten],
        ['Nhánh',         x => x.nhanh],
        ['Thương hiệu',   x => x.hang],
        ['Giá tham khảo', x => `<span class="price">${formatGia(x.gia)}</span>`],
        ['Tình trạng',    x => x.tinhTrang],
        ['Ưu điểm',       x => listHtml(x.uu)],
        ['Nhược điểm',    x => listHtml(x.nhuoc)],
        ['',              x => `<a class="btn" href="${x.link}" target="_blank" rel="sponsored noopener noreferrer">${CHU_NUT_MUA}</a>`]
    ];

    elBody.innerHTML = `
        <table class="cmp-table">
            <thead><tr><th class="cmp-corner">Thông số</th>${ds.map(x => `<th><div class="cmp-pic">${x.anh ? `<img src="${x.anh}" alt="${x.ten}">` : `<span aria-hidden="true">${LOAI[x.loai].icon}</span>`}</div>${x.ten}</th>`).join('')}</tr></thead>
            <tbody>
                ${dong.map(([nhan, fn]) => `<tr><th scope="row">${nhan}</th>${ds.map(x => `<td>${fn(x)}</td>`).join('')}</tr>`).join('')}
            </tbody>
        </table>
    `;
    elDialog.showModal();
}

/* =====================================================
   7. GỢI Ý NHANH (hộp thoại bộ lọc nhiều bước)
   Thứ tự lọc: Loại -> Nhánh -> Thương hiệu -> Tình trạng -> Khoảng giá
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
    tinhTrang: document.querySelector('#gy-tinh-trang'),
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
    dienOption(gy.nhanh, loai ? NHANH[loai] : [], loai ? 'Tất cả nhánh' : 'Chọn loại trước');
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
   Quy tắc: không chọn gì mỗi loại 1 sản phẩm; có chọn loại thì tối đa 3 sản phẩm giá cao nhất trong khoảng giá */
function timGoiY(e) {
    e.preventDefault();
    const loai  = gy.loai.value;
    const nhanh = gy.nhanh.value;
    const hang  = gy.hang.value;
    const tt    = gy.tinhTrang.value;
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
        (!tt    || x.tinhTrang === tt) &&
        (!kiemNganSach || (x.gia >= tu && x.gia <= den));

    const ds = nhacCu.filter(x => khop(x, true)).sort((a, b) => b.gia - a.gia);

    if (ds.length === 0) {
        const vuot = nhacCu.filter(x => khop(x, false)).sort((a, b) => a.gia - b.gia)[0];
        gy.ketQua.innerHTML = `<p class="gy-note">Chưa có sản phẩm nào khớp các điều kiện này.${
            vuot
                ? ` Sản phẩm gần nhất nhưng nằm ngoài khoảng giá: <b>${vuot.ten}</b> (${formatGia(vuot.gia)}).`
                : ' Nhánh hoặc tình trạng này đang được cập nhật thêm. Bạn thử bỏ bớt một điều kiện nhé.'
        }</p>`;
        return;
    }

    // Có chọn loại: lấy tối đa 3 sản phẩm (đã xếp giá cao xuống thấp).
    // Chưa chọn loại: mỗi loại lấy 1 sản phẩm.
    const goiY = loai
        ? ds.slice(0, 3)
        : Object.keys(LOAI).map(k => ds.find(x => x.loai === k)).filter(Boolean);

    gy.ketQua.innerHTML = goiY.map(x => {
        const ly = [`${x.hang} · ${x.nhanh}`];
        if (coKhoang) ly.push('Nằm trong khoảng giá bạn chọn');
        ly.push('Ưu điểm: ' + x.uu[0]);
        return `
            <article class="gy-item">
                <div class="gy-icon" aria-hidden="true">${LOAI[x.loai].icon}</div>
                <div class="gy-body">
                    <h3>${x.ten} <span class="gy-gia">${formatGia(x.gia)}</span></h3>
                    <p>${ly.join('. ')}</p>
                </div>
                <div class="gy-actions">
                    <a class="btn" href="${x.link}" target="_blank" rel="sponsored noopener noreferrer">${CHU_NUT_MUA}</a>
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
    render();
});

/* Đổi cách sắp xếp */
document.querySelector('#sap-xep').addEventListener('change', e => {
    state.sapXep = e.target.value;
    render();
});

/* Bấm chip: đổi loại, vẽ lại chip + danh sách + phần Cách chọn mua */
elChips.addEventListener('click', e => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.loai = btn.dataset.loai;
    veChips();
    render();
    veHuongDan();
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

/* Hộp thoại gợi ý nhanh: mở, đóng, đổi loại thì cập nhật nhánh/hãng, gửi form, đặt lại */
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
const btnMenu = document.querySelector('#menu-toggle');
const elNav = document.querySelector('#main-nav');
btnMenu.addEventListener('click', () => {
    const mo = elNav.classList.toggle('open');
    btnMenu.setAttribute('aria-expanded', mo);
});
elNav.addEventListener('click', e => {
    if (e.target.closest('a')) {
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
    document.querySelector('#o-tim').value = '';
    gy.dialog.close();
    veChips();
    render();
    veHuongDan();
    capNhatThanhSoSanh();
    document.querySelector('#tra-cuu').scrollIntoView({ behavior: 'smooth' });
});

/* Nút lên đầu trang */
const btnLen = document.querySelector('#to-top');
window.addEventListener('scroll', () => {
    btnLen.hidden = window.scrollY < 400;
}, { passive: true });
btnLen.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* =====================================================
   9. KHỞI ĐỘNG (chạy khi mở trang)
   ===================================================== */

/* Hiện ngày cập nhật */
const elNgay = document.querySelector('#ngay-cap-nhat');
elNgay.dateTime = NGAY_CAP_NHAT;
elNgay.textContent = new Date(NGAY_CAP_NHAT).toLocaleDateString('vi-VN', { timeZone: 'UTC' });

/* Dựng giao diện lần đầu */
khoiTaoGoiY();
veChips();
render();
veHuongDan();
capNhatThanhSoSanh();
