export const waves = [
  { title:'First contact', ships:Array(8).fill('basic'), cadence:780 },
  { title:'Debris field', ships:'fast basic asteroid fast fast asteroid basic fast asteroid fast'.split(' '), cadence:660 },
  { title:'Crossfire', ships:'shooter basic fast shooter heavy shooter asteroid fast shooter heavy shooter'.split(' '), cadence:635 },
  { title:'Blockade', ships:'heavy fast shooter asteroid fast heavy shooter fast asteroid heavy shooter heavy fast shooter'.split(' '), cadence:515 },
  { title:'The Dreadnought', ships:['boss'], cadence:0 }
];
export const enemies = {
  basic:{ hp:2, speed:112, points:100, width:44 },
  fast:{ hp:1, speed:160, points:160, width:40 },
  shooter:{ hp:3, speed:82, points:250, width:48 },
  heavy:{ hp:5, speed:77, points:360, width:57 },
  asteroid:{ hp:4, speed:105, points:90, width:61 },
  boss:{ hp:120, speed:69, points:3500, width:166 }
};
