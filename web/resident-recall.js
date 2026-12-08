// Ngày lịch Asia/Ho_Chi_Minh. Cùng ngày hoặc sau now thì bỏ. Không đổi điểm.
const saigonDay=new Intl.DateTimeFormat('en-CA',{
  timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'
});

function calendarDay(ms){
  return saigonDay.format(ms);
}

export function earlierResidentMemory(memories,residentName,now){
  if(!Array.isArray(memories)||!Number.isFinite(now))return null;
  let today;
  try{today=calendarDay(now);}catch{return null;}
  let best=null;
  for(const item of memories){
    if(!item||typeof item.caption!=='string'||!Number.isFinite(item.at))continue;
    if(!item.caption.includes(residentName))continue;
    let day;
    try{day=calendarDay(item.at);}catch{continue;}
    if(day>=today)continue;
    if(!best||item.at>best.at)best=item;
  }
  return best;
}

const nextDayLines=[
  ['chào hỏi','Hôm qua bạn ghé chào. Hôm nay sân đã quét xong rồi.'],
  ['xin lỗi','Hôm qua bạn đã xin lỗi. Mình coi như xong.'],
  ['chọc ghẹo','Hôm qua bạn chọc hơi quá. Hôm nay nói chuyện vừa thôi.'],
  ['đánh','Hôm qua đau lắm. Hôm nay đứng xa một chút.']
];

const olderDayLines=[
  ['chào hỏi','Mấy hôm trước bạn ghé chào. Sân nhà vẫn vậy.'],
  ['xin lỗi','Lời xin lỗi mấy hôm trước mình nhận rồi.'],
  ['chọc ghẹo','Mấy hôm trước bạn chọc hơi quá. Lần này nói vừa thôi.'],
  ['đánh','Lần đánh mấy hôm trước còn nhớ. Đứng xa một chút.']
];

function daysBefore(at,now){
  if(!Number.isFinite(at)||!Number.isFinite(now))return 0;
  let then,today;
  try{then=calendarDay(at);today=calendarDay(now);}catch{return 0;}
  const [y1,m1,d1]=then.split('-').map(Number);
  const [y2,m2,d2]=today.split('-').map(Number);
  return Math.round((Date.UTC(y2,m2-1,d2)-Date.UTC(y1,m1-1,d1))/86400000);
}

export function nextDayGreeting(memory,fallback,now){
  if(!memory||typeof memory.caption!=='string')return fallback;
  const lines=daysBefore(memory.at,now)>=2?olderDayLines:nextDayLines;
  for(const [verb,line] of lines){
    if(memory.caption.includes(verb))return line;
  }
  return lines===olderDayLines?'Mấy hôm trước mình còn nhớ chuyện đó.':'Hôm qua mình còn nhớ chuyện đó.';
}

const yardKinds=[
  ['chào hỏi','swept'],
  ['xin lỗi','mai'],
  ['chọc ghẹo','ruffle'],
  ['đánh','shards']
];

const yardPoints={
  swept:[[29.0,64.3],[29.7,65.1]],
  mai:[[23.6,65.5]],
  ruffle:[[26.4,65.7],[27.1,66.2]],
  shards:[[36.8,64.5],[37.6,65.0]]
};

export function yardMark(memories,now){
  const memory=earlierResidentMemory(memories,'Cô Hạnh',now);
  if(!memory)return null;
  for(const [verb,kind] of yardKinds){
    if(memory.caption.includes(verb))return {kind};
  }
  return null;
}

export function yardMarkPoints(kind){
  const points=yardPoints[kind];
  return points?points.map(point=>point.slice()):[];
}
