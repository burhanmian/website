// One reversible aisle keeps both travel directions clear of the chair.
export function stationWaypoints(desk, bench, destination) {
  const points = [desk, [desk[0] - .55, .025, .75], [1.4, .025, .95],
    [3.1, .025, .85], [bench[0] - .65, .025, .35], bench];
  return (destination === 'bench' ? points : points.slice().reverse()).map(p => [...p]);
}
export function readyToTransfer(progress) { return progress >= .999; }
