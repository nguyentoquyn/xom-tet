export const stages = [
  {name:'Dọn đất', next:'Lô đất đã dọn', need:{}, info:'Phát cỏ và chuẩn bị chỗ đặt nhà.'},
  {name:'Làm nền', next:'Nền nhà', need:{stone:8,mortar:1}, info:'Cần 8 đá và 1 bao vữa.'},
  {name:'Dựng khung', next:'Khung và vách', need:{wood:16,nails:1}, info:'Cần 16 gỗ đã xẻ và 1 hộp đinh.'},
  {name:'Lợp mái', next:'Nhà hoàn thành', need:{tiles:1}, info:'Cần 1 lô ngói.'},
];
export const products = {
  wood:{name:'Gỗ đã xẻ',price:850,icon:'🪵'}, stone:{name:'Đá',price:550,icon:'🪨'},
  mortar:{name:'Bao vữa',price:12000,icon:'🧱'}, nails:{name:'Hộp đinh',price:10000,icon:'🔨'},
  tiles:{name:'Lô ngói',price:18000,icon:'🛖'}, lantern:{name:'Đèn lồng',price:3000,icon:'🏮',decor:true},
  apricot:{name:'Chậu mai vàng',price:6000,icon:'🌼',decor:true}, table:{name:'Bàn trà gỗ',price:7000,icon:'🍵',decor:true},
};
export const games = {
  tray:{name:'Bưng mâm qua sân',icon:'🍊',type:'Khéo tay',detail:'Giữ mâm cân bằng qua sáu đoạn đường.',seats:{real:1,npc:0}},
  market:{name:'Đi chợ với 50.000',icon:'🧺',type:'Đấu đội',detail:'Giao đủ đơn hàng và giữ lại nhiều tiền nhất.',seats:{real:1,npc:0,friendlyNpc:{id:'npc-market',name:'Hàng xóm'}}},
  wishes:{name:'Chúc Tết có từ khóa',icon:'✍️',type:'Bình chọn',detail:'Viết lời chúc rồi bình chọn ẩn tên.',seats:{real:1,npc:0}},
};
export const marketItems = [
  {id:'rice',name:'Nếp',icon:'🍚',a:14000,b:11000},
  {id:'beans',name:'Đậu xanh',icon:'🫘',a:8000,b:10000},
  {id:'tea',name:'Trà sen',icon:'🍵',a:13000,b:9000},
  {id:'jam',name:'Mứt gừng',icon:'🍬',a:10000,b:12500},
  {id:'fruit',name:'Quýt',icon:'🍊',a:9000,b:7000},
  {id:'leaves',name:'Lá dong',icon:'🌿',a:5500,b:8000},
];
export const penalties = {tea:'Mời trà cả sân',gate:'Đón khách ở cổng',pose:'Tạo dáng chụp ảnh'};
export const gifts = {lantern:'Đèn lồng',apricot:'Chậu mai vàng',table:'Bàn trà gỗ'};
