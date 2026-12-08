// Design dimensions for the simulated neighborhoods. Terrain uses a separate
// ground-plane projection in Y, while vertical sprites share pixels per meter.
export const outdoorSpan=58;
export const groundDepth=48;
export const screenAspect=16/9;
export const horizontalMeters=meters=>meters*100/outdoorSpan;
export const groundMeters=meters=>meters*100/groundDepth;
export const verticalMeters=meters=>horizontalMeters(meters)*screenAspect;

export const laneMeters={paved:3.5,concrete:3.35,stone:2.8,red:3.05,earth:2.85,boardwalk:2.45,sand:2.9};
export const constructionSizes={
  rural:{span:9.4,height:5.95,room:12.8},
  tile:{span:11.1,height:6.28,room:14.2},
  garden:{span:12.2,height:6.12,room:15.2},
  manor:{span:14.1,height:7.68,room:17.3}
};
export const constructionSize=id=>constructionSizes[id]||constructionSizes.rural;
export const adultHeight=body=>body==='male'?1.70:1.61;
export const exteriorDoorHeight=2.12;
export const avatarArtHeight=196;
export const avatarSoles=185;
export const avatarCrown=16;
export const avatarFrameMeters=body=>adultHeight(body)*avatarArtHeight/(avatarSoles-avatarCrown);
