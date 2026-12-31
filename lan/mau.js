/* DANH MỤC MẪU CHẬU LAN – dùng chung cho trang lan/ và AI Control (tin gửi xưởng). Sửa mẫu, màu, số cành, chậu, giá: sửa ở đây (giá cọc còn ở Lan.gs). */
var LAN_MAU = [   // h: màu hoa, s: số cành, b: bình kèm theo, d: hợp đặt ở đâu
  {k:'M01',hc:'goc/c21.jpg',bc:'goc/b44.jpg',n:'Phòng khách',c:'MẪU 01',h:'Trắng, nhụy vàng',s:6,b:'Bình gốm trắng trơn, dáng cao',d:'Bàn console, phòng khách',g:569000,o:185000},
  {k:'M02',hc:'goc/c19.jpg',bc:'goc/b43.jpg',n:'Đỏ đô quyền quý',c:'MẪU 02',h:'Đỏ đô',s:6,b:'Bình gốm trắng trơn, dáng hũ',d:'Bàn trà phòng khách',g:519000,o:144000},
  {k:'M03',hc:'goc/c18.jpg',bc:'goc/b42.jpg',n:'Thanh lịch',c:'MẪU 03',h:'Tím xanh vân tím',s:5,b:'Bình gốm trắng nhiều cạnh',d:'Quầy lễ tân, spa',g:439000,o:122000},
  {k:'M04',hc:'goc/c22.jpg',bc:'goc/b49.jpg',n:'Bắc Âu nhẹ nhàng',c:'MẪU 04',h:'Trắng tâm hồng',s:3,b:'Bình gốm kem dáng tròn rỗng giữa (donut)',d:'Phòng khách tối giản',g:279000,o:81000},
  {k:'M05',hc:'goc/c10.jpg',bc:'goc/b36.jpg',n:'Tết Phúc',c:'MẪU 05',h:'Hồng sen đậm',s:4,b:'Túi phúc vàng chữ Phúc đỏ',d:'Trưng Tết, quà biếu',g:359000,o:115000},
  {k:'M06',hc:'goc/c23.jpg',bc:'goc/b40.jpg',n:'Sảnh biệt thự',c:'MẪU 06',h:'Tím đậm viền trắng, nhụy vàng',s:5,b:'Bình gốm trắng gân sọc, miệng loe',d:'Sảnh, phòng tiếp khách',g:439000,o:127000},
  {k:'M07',hc:'goc/c11.jpg',bc:'goc/b41.jpg',n:'Mini để bàn',c:'MẪU 07',h:'Trắng tâm hồng tím',s:3,b:'Bình trắng nhiều cạnh thắt nơ đỏ',d:'Bàn làm việc',g:279000,o:90000},
  {k:'M08',hc:'goc/c5.jpg',bc:'goc/b45.jpg',n:'Hồng phấn dịu dàng',c:'MẪU 08',h:'Hồng phấn',s:5,b:'Bình gốm trắng xếp tầng',d:'Tủ đầu giường',g:439000,o:128000},
  {k:'M09',hc:'goc/c20.jpg',bc:'goc/b59.jpg',n:'Quán cà phê',c:'MẪU 09',h:'Cam đào viền tím xanh',s:5,b:'Bình gốm trắng vân dệt',d:'Quán cà phê, cửa hàng',g:449000,o:128000},
  {k:'M10',hc:'goc/c8.jpg',bc:'goc/b65.jpg',n:'Sắc hồng tím',c:'MẪU 10',h:'Hồng tím vân',s:5,b:'Bình gốm trắng miệng nhún, buộc dây thừng',d:'Bàn tiếp khách',g:439000,o:125000},
  {k:'M11',hc:'goc/c6.jpg',bc:'goc/b27.jpg',n:'Ban công nắng',c:'MẪU 11',h:'Hồng cam vân sọc',s:5,b:'Xô thiếc trắng chữ Flowers & Garden',d:'Ban công, quán cà phê sân vườn',g:429000,o:124000},
  {k:'M12',hc:'goc/c7.jpg',bc:'goc/b31.jpg',n:'Bếp ấm',c:'MẪU 12',h:'Trắng tâm hồng',s:5,b:'Chậu cốc trắng chân cao',d:'Bàn ăn, phòng bếp',g:439000,o:128000},
  {k:'M13',hc:'goc/c9.jpg',bc:'goc/b39.jpg',bn:'túi màu đỏ bên phải trong ảnh',n:'Tết Đỏ Phát Lộc',c:'MẪU 13',h:'Hồng sen đậm',s:6,b:'Túi phúc đỏ',d:'Trưng Tết, quà biếu',g:509000,o:148000},
  {k:'M14',hc:'goc/c12.jpg',bc:'goc/b33.jpg',n:'Kệ tivi sang trọng',c:'MẪU 14',h:'Trắng nhụy vàng',s:7,b:'Chậu gốm trắng oval dài vân sọc',d:'Kệ tivi, quầy lễ tân dài',g:609000,o:173000},
  {k:'M15',hc:'goc/c7.jpg',bc:'goc/b28.jpg',n:'Quà tặng xinh',c:'MẪU 15',h:'Trắng tâm hồng',s:3,b:'Túi xách thiếc trắng chữ Flowers & Garden',d:'Quà tặng, sinh nhật',g:269000,o:82000},
  {k:'M16',hc:'goc/c6.jpg',bc:'goc/b58.jpg',n:'Góc làm việc',c:'MẪU 16',h:'Hồng cam vân sọc',s:3,b:'Bình gốm trắng dáng nhăn',d:'Bàn làm việc, văn phòng',g:279000,o:83000},
  {k:'M17',hc:'goc/c9.jpg',bc:'goc/b61.jpg',n:'Kệ sách',c:'MẪU 17',h:'Hồng sen đậm',s:3,b:'Bình gốm trắng dáng côn gân sọc',d:'Kệ sách, phòng đọc',g:279000,o:82000},
  {k:'M18',hc:'goc/c12.jpg',bc:'goc/b30.jpg',n:'Bậu cửa sổ',c:'MẪU 18',h:'Trắng nhụy vàng',s:5,b:'Chậu trắng hình hàng rào',d:'Bậu cửa sổ, kệ dài',g:419000,o:121000},
  {k:'M19',hc:'goc/c19.jpg',bc:'goc/b29.jpg',n:'Cà phê vintage',c:'MẪU 19',h:'Đỏ đô',s:5,b:'Xô thiếc trắng quai da chữ Jolie Fleur',d:'Quán cà phê, cửa hàng',g:419000,o:120000},
  {k:'M20',hc:'goc/c23.jpg',bc:'goc/b64.jpg',n:'Bàn trang điểm',c:'MẪU 20',h:'Tím đậm viền trắng, nhụy vàng',s:3,b:'Bình gốm trắng dáng eo thắt',d:'Bàn trang điểm, phòng ngủ',g:269000,o:77000}
];
var LAN_PHU_KIEN = "Lá lan xanh + rêu phủ gốc, cắm cố định bằng xốp như ảnh";
