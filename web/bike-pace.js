// Nhịp tuyến T04. Đi bộ 3,35 m/s là 1. Chỉ mode 'bike' dùng 3,85 / 3,35. Không phải va chạm.
export function paceScale(mode){
  return mode==='bike'?3.85/3.35:1;
}

// Xuống xe về đi bộ, lên xe về xe. Động từ khác giữ 'bike', còn lại 'walk'.
export function nextPace(mode, verb){
  if(verb==='dismount') return 'walk';
  if(verb==='mount') return 'bike';
  return mode==='bike'?'bike':'walk';
}
