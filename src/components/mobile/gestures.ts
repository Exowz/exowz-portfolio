/**
 * Gesture-completion decisions for Motion drags.
 * `offset` is total pixels dragged from the start; `velocity` is px/s at release.
 * Downward = positive Y; upward = negative Y.
 *
 * A gesture completes when the point it is heading to (its offset plus the
 * momentum projection) passes the threshold, as in Apple's "Designing Fluid
 * Interfaces". So a short fast flick completes, and a long drag that the
 * finger then reverses does not: the release velocity says where it is going.
 */
const GESTURE_DISTANCE_THRESHOLD_PX = 110;

/**
 * Apple's exponential-decay projection: how far a release velocity carries.
 * 0.995 sits between Apple's normal (0.998) and fast (0.99) rates, so a flick
 * from rest completes at about 550 px/s, the speed this site has always used.
 */
const DECELERATION_RATE = 0.995;

export function projectMomentum(velocity: number, decelerationRate = DECELERATION_RATE): number {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

function projected(offset: number, velocity: number): number {
  return offset + projectMomentum(velocity);
}

/** A drag/flick downward far/fast enough to dismiss a sheet. */
export function shouldDismissDownward(offsetY: number, velocityY: number): boolean {
  return projected(offsetY, velocityY) > GESTURE_DISTANCE_THRESHOLD_PX;
}

/** A drag/flick upward far/fast enough to unlock (enter the site). */
export function shouldUnlockUpward(offsetY: number, velocityY: number): boolean {
  return projected(offsetY, velocityY) < -GESTURE_DISTANCE_THRESHOLD_PX;
}

/** A drag/flick rightward from the left edge far/fast enough to go back. */
export function shouldGoBackRightward(offsetX: number, velocityX: number): boolean {
  return projected(offsetX, velocityX) > GESTURE_DISTANCE_THRESHOLD_PX;
}
