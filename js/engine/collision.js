export function resolveCircleRect(circle, rect) {
  const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));

  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= circle.r * circle.r) {
    return false;
  }

  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    const overlap = circle.r - dist;
    circle.x += (dx / dist) * overlap;
    circle.y += (dy / dist) * overlap;
  } else {
    // Center is inside the rectangle; push out along the shallowest axis
    const leftPen = circle.x - rect.x;
    const rightPen = rect.x + rect.w - circle.x;
    const topPen = circle.y - rect.y;
    const bottomPen = rect.y + rect.h - circle.y;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

    if (minPen === leftPen) {
      circle.x = rect.x - circle.r;
    } else if (minPen === rightPen) {
      circle.x = rect.x + rect.w + circle.r;
    } else if (minPen === topPen) {
      circle.y = rect.y - circle.r;
    } else {
      circle.y = rect.y + rect.h + circle.r;
    }
  }

  return true;
}

export function resolveCircleCircle(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const minDist = a.r + b.r;
  const distSq = dx * dx + dy * dy;

  if (distSq >= minDist * minDist) {
    return false;
  }

  const dist = Math.sqrt(distSq);
  if (dist > 1e-6) {
    const overlap = minDist - dist;
    a.x += (dx / dist) * overlap;
    a.y += (dy / dist) * overlap;
  } else {
    a.x += minDist;
  }

  return true;
}

export function circleIntersectsCircle(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const minDist = a.r + b.r;
  return dx * dx + dy * dy < minDist * minDist;
}
