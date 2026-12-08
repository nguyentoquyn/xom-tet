// Landscape directions for the playable 2D interpretations. Each palette lists
// sky, distant ground, near ground, water, stone and a detail accent.
export const tourProfiles = {
  'ho-hoan-kiem': {
    terrain: 'lake', feature: 'tower', title: 'Tháp Rùa giữa hồ',
    note: 'Tháp Rùa đứng trên gò nhỏ giữa hồ. Cầu Thê Húc nối bờ hồ với đền Ngọc Sơn.',
    palette: ['#c4dbd6', '#8f9f7c', '#83a46f', '#517e70', '#848b78', '#d49a4d']
  },
  'thac-ban-gioc': {
    terrain: 'river', feature: 'waterfall', title: 'Các tầng thác bên sông Quây Sơn',
    note: 'Những tầng nước trắng đổ qua vách đá vôi vào dòng Quây Sơn.',
    palette: ['#c5e3df', '#789986', '#8cab68', '#63aa99', '#849191', '#deb876']
  },
  'dong-van': {
    terrain: 'mountain', feature: 'rocks', title: 'Sườn núi đá vôi',
    note: 'Đá vôi lộ rõ trên sườn núi và ven những cung đường của cao nguyên.',
    palette: ['#d1dacf', '#8d9b83', '#79905a', '#648577', '#727675', '#c9ad78']
  },
  'doi-a1': {
    terrain: 'mountain', feature: 'monument', title: 'Dấu tích chiến trường trên đồi',
    note: 'Đồi A1 là một di tích của chiến trường Điện Biên Phủ.',
    palette: ['#cfded5', '#88967c', '#8b9f5f', '#719082', '#8b8273', '#c9a665']
  },
  'sin-suoi-ho': {
    terrain: 'mountain', feature: 'garden', title: 'Vườn hoa bên đường bản',
    note: 'Bản Sin Suối Hồ của người Mông nằm giữa cảnh núi rừng Lai Châu.',
    palette: ['#d1e1d9', '#839c89', '#89a46f', '#678f84', '#8e897b', '#ddad78']
  },
  'doi-che-moc-chau': {
    terrain: 'farm', feature: 'fields', title: 'Luống chè uốn theo sườn đồi',
    note: 'Các luống chè chạy theo đường cong địa hình trên những đồi thoải Mộc Châu.',
    palette: ['#d1e3d1', '#8fa57b', '#659758', '#71a18c', '#948a76', '#d7b27d']
  },
  'mu-cang-chai': {
    terrain: 'mountain', feature: 'terraces', title: 'Ruộng bậc thang Mù Cang Chải',
    note: 'Những thửa ruộng xếp thành bậc nối tiếp nhau trên sườn núi.',
    palette: ['#c3dccb', '#8fa17a', '#929e58', '#6f8e79', '#8e7e64', '#d9b45f']
  },
  'tra-tan-cuong': {
    terrain: 'farm', feature: 'market', title: 'Gian tìm hiểu và thưởng trà',
    note: 'Không gian văn hóa trà giới thiệu cách trồng, chế biến và thưởng trà Tân Cương.',
    palette: ['#c9e1c7', '#8aa06d', '#72914f', '#699b7f', '#867d64', '#cbb477']
  },
  'dong-tam-thanh': {
    terrain: 'cave', feature: 'caves', title: 'Vòm đá trong động',
    note: 'Các vòm đá tự nhiên là nét nổi bật của khu danh thắng Tam Thanh.',
    palette: ['#bacbd2', '#7f9296', '#82957c', '#598387', '#747e83', '#caac7d']
  },
  'vinh-ha-long': {
    terrain: 'coast', feature: 'rocks', title: 'Đảo đá vôi nổi trên vịnh',
    note: 'Các khối núi đá vôi nhô lên khỏi mặt nước, tạo thành cảnh quan đặc trưng của vịnh.',
    palette: ['#badcdb', '#77978d', '#8da978', '#51968d', '#788d84', '#e1c28d']
  },
  'tranh-dong-ho': {
    terrain: 'city', feature: 'market', title: 'Sạp tranh khắc gỗ',
    note: 'Tranh dân gian Đông Hồ được in từ các ván khắc gỗ.',
    palette: ['#dbd9c2', '#a8aa7d', '#9ca36c', '#749388', '#8c7c67', '#d99c46']
  },
  'den-hung': {
    terrain: 'temple', feature: 'gate', title: 'Cổng đền trên núi Nghĩa Lĩnh',
    note: 'Quần thể Đền Hùng nằm trên núi Nghĩa Lĩnh, với lối bậc đá dẫn lên các đền.',
    palette: ['#cfded1', '#90a17d', '#799365', '#688f84', '#8a8776', '#d6ab6c']
  },
  'quan-dao-cat-ba': {
    terrain: 'coast', feature: 'harbor', title: 'Bến nhìn ra quần đảo đá',
    note: 'Quần đảo Cát Bà có rừng, nhiều vịnh và các đảo đá vôi.',
    palette: ['#bcdce1', '#769b91', '#80a269', '#4e9da3', '#7e918e', '#dec095']
  },
  'pho-hien': {
    terrain: 'river', feature: 'gate', title: 'Cổng gạch xóm phố bên sông',
    note: 'Phố Hiến là khu phố lịch sử gắn với sông Hồng ở Hưng Yên.',
    palette: ['#d5dfc8', '#9ba17c', '#8ca073', '#758c79', '#907e69', '#d7a767']
  },
  'trang-an': {
    terrain: 'cave', feature: 'boats', title: 'Bến thuyền dưới chân núi đá',
    note: 'Tuyến thuyền ở Tràng An đi qua những hang nước giữa các dãy núi đá vôi.',
    palette: ['#c3dacf', '#819e88', '#82a573', '#558e7d', '#7e8780', '#d4b782']
  },
  'pu-luong': {
    terrain: 'mountain', feature: 'terraces', title: 'Bậc ruộng giữa núi rừng',
    note: 'Ruộng bậc thang xen giữa các sườn núi và thung lũng ở Pù Luông.',
    palette: ['#cddfcf', '#819b83', '#9ca75c', '#6e9381', '#85836f', '#d7b45a']
  },
  'kim-lien': {
    terrain: 'farm', feature: 'garden', title: 'Vườn làng Kim Liên',
    note: 'Khu di tích Kim Liên gắn với quê hương của Chủ tịch Hồ Chí Minh tại Nghệ An.',
    palette: ['#d5deca', '#98a57b', '#94a871', '#82a197', '#a09277', '#dbc388']
  },
  'thien-cam': {
    terrain: 'coast', feature: 'harbor', title: 'Lối dạo ven cung cát',
    note: 'Bờ cát ở biển Thiên Cầm uốn vòng bên làn nước.',
    palette: ['#c4e0e1', '#86a298', '#a5b47e', '#64acb2', '#b9af96', '#e3bd7c']
  },
  'phong-nha': {
    terrain: 'cave', feature: 'caves', title: 'Cửa hang trên dòng nước',
    note: 'Phong Nha – Kẻ Bàng nổi bật với núi đá vôi, sông ngầm và hệ thống hang động.',
    palette: ['#b0c3c4', '#688386', '#7e9570', '#447f84', '#64737b', '#c8ac79']
  },
  'dai-noi-hue': {
    terrain: 'temple', feature: 'gate', title: 'Ngọ Môn',
    note: 'Qua Ngọ Môn là lối vào không gian cung đình triều Nguyễn trong Đại Nội.',
    palette: ['#d6ddd1', '#a0a690', '#8a9e6f', '#708f81', '#928879', '#d9aa61']
  },
  'cau-rong': {
    terrain: 'river', feature: 'bridge', title: 'Nhịp cầu hình rồng',
    note: 'Thân rồng uốn theo nhịp cầu bắc qua sông Hàn, đầu hướng ra biển Đông.',
    palette: ['#abc9db', '#8799ae', '#8ca191', '#5998ac', '#7e8895', '#e9b841']
  },
  'chua-minh-duc': {
    terrain: 'temple', feature: 'statue', title: 'Tượng Quan Âm trên núi Thiên Mã',
    note: 'Tượng Quan Âm cao 125 m trên núi Thiên Mã, gần cửa Đại ở cuối sông Trà Khúc.',
    palette: ['#c8e0ed', '#8fa891', '#8fa36b', '#76a1a3', '#a5a59e', '#dfb578']
  },
  'nui-thien-an': {
    terrain: 'mountain', feature: 'pagoda', title: 'Chùa trên núi Thiên Ấn',
    note: 'Núi có đỉnh tương đối bằng, ngôi chùa ở trên núi và góc nhìn xuống sông Trà Khúc.',
    palette: ['#d9e3d3', '#88a087', '#8a9d64', '#6b9a94', '#968677', '#d7a66d']
  },
  'cong-to-vo': {
    terrain: 'coast', feature: 'arch', title: 'Vòm đá núi lửa',
    note: 'Vòm đá tự nhiên nằm giữa bãi nham thạch đen ở bờ tây đảo Lớn, Lý Sơn.',
    palette: ['#c0dfeb', '#7b9f9a', '#9fa578', '#59abb3', '#59616b', '#e6c58b']
  },
  'ky-co': {
    terrain: 'coast', feature: 'rocks', title: 'Vách đá ôm bãi biển',
    note: 'Kỳ Co có dải cát ven nước xanh, bên những vách đá ở Quy Nhơn.',
    palette: ['#bfdfea', '#849a9d', '#a4ab73', '#56b5bc', '#a09083', '#eec48f']
  },
  'thap-ba-ponagar': {
    terrain: 'temple', feature: 'tower', title: 'Cụm tháp Chăm bằng gạch',
    note: 'Những tháp gạch là nét nổi bật của kiến trúc Chăm tại Tháp Bà Po Nagar.',
    palette: ['#c5dce1', '#8d9f8b', '#8ea371', '#6396a1', '#a37762', '#dcb080']
  },
  'ganh-da-dia': {
    terrain: 'coast', feature: 'rocks', title: 'Cụm cột bazan ven sóng',
    note: 'Các cột đá bazan xếp sát nhau, tạo nên bề mặt đặc trưng của Gành Đá Đĩa.',
    palette: ['#b9d5de', '#7e9692', '#929e78', '#55999f', '#666b72', '#d8b790']
  },
  'ho-xuan-huong': {
    terrain: 'lake', feature: 'garden', title: 'Vườn ven hồ Đà Lạt',
    note: 'Hồ Xuân Hương nằm giữa Đà Lạt, có lối dạo ven mặt nước.',
    palette: ['#cbd7e1', '#879e9a', '#8da67a', '#6798a0', '#8d8d87', '#d0ab95']
  },
  'cat-tien': {
    terrain: 'forest', feature: 'garden', title: 'Lối đi dưới tán rừng',
    note: 'Vườn quốc gia Cát Tiên bảo tồn hệ sinh thái rừng và nhiều loài sinh vật.',
    palette: ['#c8d9ba', '#79906f', '#769358', '#668c7e', '#83796b', '#c7a36b']
  },
  'ben-thanh': {
    terrain: 'city', feature: 'market', title: 'Tháp đồng hồ chợ Bến Thành',
    note: 'Tháp đồng hồ là dấu hiệu nhận ra chợ Bến Thành giữa khu phố.',
    palette: ['#e0dcce', '#a4aa98', '#9ba982', '#85a09d', '#9d8877', '#d2a667']
  },
  'nui-ba-den': {
    terrain: 'mountain', feature: 'statue', title: 'Điểm nhìn trên sườn núi',
    note: 'Từ sườn núi Bà Đen có thể ngắm đồng bằng Tây Ninh bên dưới.',
    palette: ['#d5e0d8', '#889e87', '#90a06c', '#75978c', '#8f8e85', '#dcb876']
  },
  'tram-chim': {
    terrain: 'wetland', feature: 'boats', title: 'Lối nhìn ra đồng ngập nước',
    note: 'Tràm Chim bảo tồn vùng đất ngập nước và các loài chim của Đồng Tháp Mười.',
    palette: ['#d3e3d0', '#91a887', '#9ca96a', '#7ba295', '#8b8c75', '#d6bb77']
  },
  'cai-mon': {
    terrain: 'farm', feature: 'garden', title: 'Vườn hoa kiểng',
    note: 'Cái Mơn có các vườn ươm cây giống, hoa và cây kiểng.',
    palette: ['#d2e3cd', '#8ca884', '#88a66d', '#72a99b', '#9a8e79', '#e4ae79']
  },
  'phu-quoc': {
    terrain: 'coast', feature: 'harbor', title: 'Bãi cát và bến đảo',
    note: 'Phú Quốc có nhiều bờ biển và những làng chài ven đảo.',
    palette: ['#c3e3e8', '#90b0a1', '#91ae76', '#58b2b0', '#a99b89', '#e7c87e']
  },
  'cai-rang': {
    terrain: 'river', feature: 'boats', title: 'Ghe hàng và bẹo trên sông',
    note: 'Ghe ở chợ nổi treo hàng lên bẹo để người đi ghe khác dễ nhìn thấy.',
    palette: ['#d1e2da', '#8ba68e', '#93aa73', '#73a49d', '#998777', '#dcb571']
  },
  'ninh-kieu': {
    terrain: 'river', feature: 'boats', title: 'Phố hoa và bến sông',
    note: 'Phố hoa và bến trong game, không phải chợ nổi.',
    palette: ['#d1e2da', '#8ba68e', '#93aa73', '#73a49d', '#998777', '#dcb571']
  },
  'mui-ca-mau': {
    terrain: 'wetland', feature: 'monument', title: 'Mũi đất bên rừng ngập mặn',
    note: 'Mũi Cà Mau là điểm đến ở cực Nam, nơi có hệ sinh thái rừng ngập mặn.',
    palette: ['#c5dfd8', '#829f8a', '#84a26c', '#659c94', '#838d7e', '#d7b881']
  }
};
