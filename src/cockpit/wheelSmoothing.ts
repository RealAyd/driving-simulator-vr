/**
 * The steering wheel as it is drawn: the car's steering eased over about a tenth of a second, and still while the
 * steering only trembles (small corrections either way, four times larger at the wheel, read as a shaking wheel).
 */
export const WHEEL_EASE_SECONDS=.09;
/** Wheel turn (radians) under which a change of direction is not drawn: about one degree. */
export const WHEEL_STILL=.018;

export function easeWheel(shown:number,target:number,dt:number,movingBy=0):{turn:number;movingBy:number}{
  const gap=target-shown;
  // A reversal smaller than the still band is not followed; a steady turn the same way always is.
  if(Math.abs(gap)<WHEEL_STILL&&Math.sign(gap)!==Math.sign(movingBy))return {turn:shown,movingBy:0};
  const step=gap*(1-Math.exp(-Math.max(0,dt)/WHEEL_EASE_SECONDS));
  return {turn:shown+step,movingBy:step};
}
