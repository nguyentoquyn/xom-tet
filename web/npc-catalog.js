const npcVillage=[
  {id:'me-hanh',name:'Cô Hạnh',role:'Hàng xóm',body:'female',outfit:'garden',speed:2.9,
    greeting:'Đang quét sân đấy. Mấy hôm nữa hoa mai trước ngõ nở vàng cả xóm.',
    taste:['hoa mai'],
    route:[[46,71],[37,73],[47,79],[58,73],[60,68]],pause:2.9},
  {id:'bac-phuc',name:'Bác Phúc',role:'Thợ mộc',body:'male',outfit:'linen',speed:3.6,
    greeting:'Gỗ mới đưa về còn thơm. Lát ghé bãi, bác chỉ cho xem thớ gỗ làm cửa.',
    route:[[75,73],[82,77],[88,81],[89,74],[78,71]],pause:3.2},
  {id:'be-lan',name:'Lan',role:'Người buôn hoa',body:'female',outfit:'ao-dai-jade',speed:4.0,
    greeting:'Mình mang mấy chậu hoa ra chợ. Cậu thấy chậu cúc nào đẹp thì để dành nhé!',
    route:[[19,65],[12,69],[17,73],[32,69],[23,68]],pause:2.6},
  {id:'anh-son',name:'Anh Sơn',role:'Người giữ sân hội',body:'male',outfit:'daily',speed:3.4,
    greeting:'Sân hội sắp treo đèn. Tối mà ghé, coi chừng mải chơi quên đường về!',
    route:[[67,70],[75,65],[78,64],[85,67],[76,73]],pause:3.8}
];
const npcTour=[
  {id:'quynh',name:'Quỳnh',role:'Khách tham quan',body:'female',outfit:'linen',speed:4.0,
    greeting:'Đoạn phía trước có góc ngắm cảnh đẹp. Mình đang đi tìm chỗ chụp một tấm.',
    route:[[33,66],[46,69],[64,65],[72,65],[61,68],[37,69]],pause:3.6},
  {id:'minh',name:'Minh',role:'Khách tham quan',body:'male',outfit:'city',speed:3.6,
    greeting:'Mình định mua chút quà về nhà. Quầy bên kia trông vui ghê.',
    route:[[62,74],[60,81],[63,86],[64,88],[61,80],[62,72],[53,72]],pause:3.6},
  {id:'an',name:'An',role:'Người chơi hội',body:'male',outfit:'ao-dai-jade',speed:4.6,
    greeting:'Tớ vừa ném trượt cả ba vòng. Thử xem cậu có trúng không!',
    route:[[41,78],[39,87],[47,90],[42,85],[43,76],[40,72]],pause:2.5},
  {id:'thao',name:'Cô Thảo',role:'Người bán hàng',body:'female',outfit:'garden',speed:3.7,
    greeting:'Vừa đi tham quan về à? Ghé ngồi nghỉ, bên quán có đồ ngon đấy.',
    route:[[57,64],[46,64],[34,67],[27,65],[35,63],[46,67]],pause:4.1}
];

export function sceneResidents(touring){
  return touring?npcTour:npcVillage;
}
export const residentActions={
  greet:{label:'Chào hỏi',change:1,delay:1200},
  apologize:{label:'Xin lỗi',change:2,delay:1400},
  tease:{label:'Chọc ghẹo',change:-1,delay:1800},
  hit:{label:'Đánh',change:-3,delay:3000}
};
export const residentLines={
  greet:'Chúc bạn năm mới vui vẻ!',
  apologize:'Ừ, mình bỏ qua lần này.',
  tease:'Thôi nha, mình đang bận.',
  hit:'Đừng đánh tôi!'
};
export function residentBubble(verb, score){
  if(typeof score==='number'&&score<=-3)return 'Cho tôi yên một lúc nhé.';
  return residentLines[verb];
}
