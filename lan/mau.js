/* DANH MỤC MẪU CHẬU LAN – dùng chung cho trang lan/ và AI Control (tin gửi xưởng). Sửa mẫu, màu, số cành, chậu, giá: sửa ở đây (giá cọc còn ở Lan.gs). */
var LAN_MAU = [   // h: màu hoa, s: số cành, b: bình kèm theo, d: hợp đặt ở đâu
  {k:'M01',n:'Phòng khách',c:'MẪU 01',h:'Trắng, nhụy vàng',s:6,b:'Bình gốm trắng trơn, dáng cao',d:'Bàn console, phòng khách',g:559000,o:185000},
  {k:'M02',n:'Đỏ đô quyền quý',c:'MẪU 02',h:'Đỏ đô',s:6,b:'Bình gốm trắng trơn, dáng hũ',d:'Bàn trà phòng khách',g:459000,o:142000},
  {k:'M03',n:'Thanh lịch',c:'MẪU 03',h:'Tím xanh vân tím',s:5,b:'Bình gốm trắng nhiều cạnh',d:'Quầy lễ tân, spa',g:389000,o:120000},
  {k:'M04',n:'Bắc Âu nhẹ nhàng',c:'MẪU 04',h:'Trắng tâm hồng',s:3,b:'Bình gốm kem dáng tròn rỗng giữa (donut)',d:'Phòng khách tối giản',g:249000,o:80000},
  {k:'M05',n:'Tết Phúc',c:'MẪU 05',h:'Hồng sen đậm',s:4,b:'Túi phúc vàng chữ Phúc đỏ',d:'Trưng Tết, quà biếu',g:369000,o:115000},
  {k:'M06',n:'Sảnh biệt thự',c:'MẪU 06',h:'Tím đậm viền trắng, nhụy vàng',s:5,b:'Bình gốm trắng gân sọc, miệng loe',d:'Sảnh, phòng tiếp khách',g:389000,o:125000},
  {k:'M07',n:'Mini để bàn',c:'MẪU 07',h:'Trắng tâm hồng tím',s:3,b:'Bình trắng nhiều cạnh thắt nơ đỏ',d:'Bàn làm việc',g:249000,o:89000},
  {k:'M08',n:'Hồng phấn dịu dàng',c:'MẪU 08',h:'Hồng phấn',s:5,b:'Bình gốm trắng xếp tầng',d:'Tủ đầu giường',g:389000,o:126000},
  {k:'M09',n:'Quán cà phê',c:'MẪU 09',h:'Cam đào viền tím xanh',s:5,b:'Bình gốm trắng vân dệt',d:'Quán cà phê, cửa hàng',g:399000,o:126000},
  {k:'M10',n:'Sắc hồng tím',c:'MẪU 10',h:'Hồng tím vân',s:5,b:'Bình gốm trắng miệng nhún, buộc dây thừng',d:'Bàn tiếp khách',g:389000,o:123000},
  {k:'M11',n:'Ban công nắng',c:'MẪU 11',h:'Hồng cam vân sọc',s:5,b:'Xô thiếc trắng chữ Flowers & Garden',d:'Ban công, quán cà phê sân vườn',g:379000,o:122000},
  {k:'M12',n:'Bếp ấm',c:'MẪU 12',h:'Trắng tâm hồng',s:5,b:'Chậu cốc trắng chân cao',d:'Bàn ăn, phòng bếp',g:389000,o:126000},
  {k:'M13',n:'Tết Đỏ Phát Lộc',c:'MẪU 13',h:'Hồng sen đậm',s:6,b:'Túi phúc đỏ',d:'Trưng Tết, quà biếu',g:449000,o:146000},
  {k:'M14',n:'Kệ tivi sang trọng',c:'MẪU 14',h:'Trắng nhụy vàng',s:7,b:'Chậu gốm trắng oval dài vân sọc',d:'Kệ tivi, quầy lễ tân dài',g:539000,o:170000},
  {k:'M15',n:'Quà tặng xinh',c:'MẪU 15',h:'Trắng tâm hồng',s:3,b:'Túi xách thiếc trắng chữ Flowers & Garden',d:'Quà tặng, sinh nhật',g:239000,o:81000},
  {k:'M16',n:'Góc làm việc',c:'MẪU 16',h:'Hồng cam vân sọc',s:3,b:'Bình gốm trắng dáng nhăn',d:'Bàn làm việc, văn phòng',g:249000,o:82000},
  {k:'M17',n:'Kệ sách',c:'MẪU 17',h:'Hồng sen đậm',s:3,b:'Bình gốm trắng dáng côn gân sọc',d:'Kệ sách, phòng đọc',g:249000,o:81000},
  {k:'M18',n:'Bậu cửa sổ',c:'MẪU 18',h:'Trắng nhụy vàng',s:5,b:'Chậu trắng hình hàng rào',d:'Bậu cửa sổ, kệ dài',g:369000,o:119000},
  {k:'M19',n:'Cà phê vintage',c:'MẪU 19',h:'Đỏ đô',s:5,b:'Xô thiếc trắng quai da chữ Jolie Fleur',d:'Quán cà phê, cửa hàng',g:369000,o:118000},
  {k:'M20',n:'Bàn trang điểm',c:'MẪU 20',h:'Tím đậm viền trắng, nhụy vàng',s:3,b:'Bình gốm trắng dáng eo thắt',d:'Bàn trang điểm, phòng ngủ',g:239000,o:76000}
];
var LAN_PHU_KIEN = "Lá lan xanh + rêu phủ gốc, cắm cố định bằng xốp như ảnh";
