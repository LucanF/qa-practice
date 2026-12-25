// One suspect, drawn in pixels from the same row that the query sees.
const HAT = { red: '#e0524f', blue: '#4f7be0', green: '#3fae6c' };
const COAT = { red: '#c7423f', blue: '#3c63c4', green: '#2f9058', grey: '#8d90a3' };
const SKIN = ['#f3c9a5', '#e0a878', '#c98d5f', '#9a6240'];
const HAIR = ['#3a2a20', '#7a4b26', '#d9a441', '#1f1f2b', '#8f8f99'];
const box = (fill, x, y, width, height) => <rect fill={fill} x={x} y={y} width={width} height={height} />;

export default function Person({ p }) {
  const n = p.name.length * 3 + p.name.charCodeAt(0) + p.id;
  const skin = SKIN[n % 4];
  const hair = HAIR[n % 5];
  const long = /a$/.test(p.name);
  return (
    <svg viewBox="0 0 20 40" shapeRendering="crispEdges" aria-hidden="true">
      {long && box(hair, 4, 5, 12, 11)}
      {box(skin, 6, 5, 8, 8)}{box(skin, 8, 13, 4, 2)}
      {box(hair, 5, 3, 10, 3)}{!long && box(hair, 5, 5, 1, 3)}{!long && box(hair, 14, 5, 1, 3)}
      {box('#a8544a', 9, 11, 2, 1)}
      {p.glasses === 'yes' && <path d="M6.5 7.5h3v2h-3zM10.5 7.5h3v2h-3zM9.5 8.5h1" fill="rgba(255,255,255,.55)" stroke="#11121f" strokeWidth=".9" shapeRendering="auto" />}
      {box('#23243a', 8, 8, 1, 1)}{box('#23243a', 11, 8, 1, 1)}
      {p.hat && <>{box(HAT[p.hat], 5, 0, 10, 4)}{box(HAT[p.hat], 3, 4, 14, 1.4)}{box('#23243a', 5, 3, 10, 1)}</>}
      {box(COAT[p.coat], 3, 15, 14, 25)}{box('#23243a', 9.5, 15, 1, 25)}{box(skin, 8, 15, 4, 1.5)}
      {box('rgba(0,0,0,.25)', 5, 19, 1, 21)}{box('rgba(0,0,0,.25)', 14, 19, 1, 21)}
    </svg>
  );
}
