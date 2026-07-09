import { Axis, AxisDirection } from '@/types/axis';
import { getEnglishLabel, getNumberLabel } from './labels';

export function createInitialAxes(): Axis[] {
  const vertical: Axis[] = [0, 4, 8, 12].map((pos, i) => ({
    id: `v-${i + 1}`,
    name: getEnglishLabel(i),
    position: pos,
    direction: 'vertical',
  }));

  const horizontal: Axis[] = [0, 3.5, 7, 10.5].map((pos, i) => ({
    id: `h-${i + 1}`,
    name: getNumberLabel(i),
    position: pos,
    direction: 'horizontal',
  }));

  return [...vertical, ...horizontal];
}

export function normalizeAxes(axes: Axis[]): Axis[] {
  const vertical = sortAxesByPosition(
    axes.filter((a) => a.direction === 'vertical')
  ).map((axis, index) => ({
    ...axis,
    name: getEnglishLabel(index),
  }));

  const horizontal = sortAxesByPosition(
    axes.filter((a) => a.direction === 'horizontal')
  ).map((axis, index) => ({
    ...axis,
    name: getNumberLabel(index),
  }));

  return [...vertical, ...horizontal];
}

export function sortAxesByPosition(axes: Axis[]): Axis[] {
  return [...axes].sort((a, b) => a.position - b.position);
}

export function getAxesByDirection(
  axes: Axis[],
  direction: AxisDirection
): Axis[] {
  return sortAxesByPosition(axes.filter((axis) => axis.direction === direction));
}

export function formatMeters(value: number): string {
  return `${value.toFixed(2)} m`;
}

export function addAxis(axes: Axis[], direction: AxisDirection): Axis[] {
  const sameDirectionAxes = getAxesByDirection(axes, direction);
  const lastAxis = sameDirectionAxes[sameDirectionAxes.length - 1];

  const defaultGap = direction === 'vertical' ? 4 : 3.5;
  const newPosition = lastAxis ? lastAxis.position + defaultGap : 0;

  const newAxis: Axis = {
    id: `${direction}-${Date.now()}`,
    name: '',
    position: newPosition,
    direction,
  };

  return normalizeAxes([...axes, newAxis]);
}

export function removeAxis(axes: Axis[], axisId: string): Axis[] {
  const axis = axes.find((item) => item.id === axisId);
  if (!axis) return axes;

  const sameDirectionCount = axes.filter(
    (item) => item.direction === axis.direction
  ).length;

  if (sameDirectionCount <= 2) {
    return axes;
  }

  return normalizeAxes(axes.filter((item) => item.id !== axisId));
}

export function updateAxisDistance(
  axes: Axis[],
  axisId: string,
  newDistance: number
): Axis[] {
  const targetAxis = axes.find((axis) => axis.id === axisId);
  if (!targetAxis) return axes;

  const sameDirectionAxes = getAxesByDirection(axes, targetAxis.direction);
  const targetIndex = sameDirectionAxes.findIndex((axis) => axis.id === axisId);

  if (targetIndex <= 0) {
    return axes;
  }

  const safeDistance = Math.max(0.5, newDistance);
  const previousAxis = sameDirectionAxes[targetIndex - 1];
  const oldPosition = targetAxis.position;
  const newPosition = previousAxis.position + safeDistance;
  const delta = newPosition - oldPosition;

  const updatedSameDirection = sameDirectionAxes.map((axis, index) => {
    if (index < targetIndex) return axis;

    return {
      ...axis,
      position: Number((axis.position + delta).toFixed(2)),
    };
  });

  const otherDirectionAxes = axes.filter(
    (axis) => axis.direction !== targetAxis.direction
  );

  return normalizeAxes([...otherDirectionAxes, ...updatedSameDirection]);
}
export function getAxisSpan(axes: Axis[], direction: AxisDirection): number {
  const sameDirectionAxes = getAxesByDirection(axes, direction);

  if (sameDirectionAxes.length === 0) {
    return 0;
  }

  const firstAxis = sameDirectionAxes[0];
  const lastAxis = sameDirectionAxes[sameDirectionAxes.length - 1];

  return lastAxis.position - firstAxis.position;
}
