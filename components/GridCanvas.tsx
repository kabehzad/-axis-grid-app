'use client';

import { useMemo, useState } from 'react';
import { Circle, Group, Layer, Line, Rect, Stage, Text } from 'react-konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { Axis } from '@/types/axis';
import type { SiteMargins } from '@/types/site';

type AxisDirection = 'vertical' | 'horizontal';

type GridCanvasProps = {
  axes: Axis[];
  siteMargins: SiteMargins;
  onChange: (axes: Axis[]) => void;
  width: number;
  height: number;
};

const getAxisDirection = (axis: Axis): AxisDirection => {
  return ((axis as any).direction ?? (axis as any).type) === 'horizontal'
    ? 'horizontal'
    : 'vertical';
};

const getAxisPosition = (axis: Axis): number => {
  return Number((axis as any).position ?? 0);
};

const getAxisId = (axis: Axis): string => {
  return String((axis as any).id);
};

const getAxisLabel = (axis: Axis): string => {
  return String((axis as any).label ?? (axis as any).id);
};

const roundToTwoDecimals = (value: number) => {
  return Math.round(value * 100) / 100;
};

export default function GridCanvas({
  axes,
  siteMargins,
  onChange,
  width,
  height,
}: GridCanvasProps) {
  const [selectedAxisId, setSelectedAxisId] = useState<string | null>(null);

  const isMobile = width < 640;

  const PADDING = isMobile ? 36 : 70;
  const AXIS_HIT_WIDTH = isMobile ? 28 : 16;
  const AXIS_STROKE_WIDTH = isMobile ? 2.5 : 2;
  const SELECTED_STROKE_WIDTH = isMobile ? 4 : 3;
  const LABEL_FONT_SIZE = isMobile ? 13 : 15;
  const DIMENSION_FONT_SIZE = isMobile ? 11 : 13;
  const BADGE_WIDTH = isMobile ? 34 : 42;
  const BADGE_HEIGHT = isMobile ? 24 : 28;

  const verticalAxes = useMemo(
    () =>
      axes
        .filter((axis) => getAxisDirection(axis) === 'vertical')
        .sort((a, b) => getAxisPosition(a) - getAxisPosition(b)),
    [axes]
  );

  const horizontalAxes = useMemo(
    () =>
      axes
        .filter((axis) => getAxisDirection(axis) === 'horizontal')
        .sort((a, b) => getAxisPosition(a) - getAxisPosition(b)),
    [axes]
  );

  const siteWidth = useMemo(() => {
    const maxAxis = verticalAxes.length
      ? Math.max(...verticalAxes.map(getAxisPosition))
      : 0;

    return (
      maxAxis +
      Number(siteMargins.verticalStartMargin ?? 0) +
      Number(siteMargins.verticalEndMargin ?? 0)
    );
  }, [verticalAxes, siteMargins.verticalStartMargin, siteMargins.verticalEndMargin]);

  const siteHeight = useMemo(() => {
    const maxAxis = horizontalAxes.length
      ? Math.max(...horizontalAxes.map(getAxisPosition))
      : 0;

    return (
      maxAxis +
      Number(siteMargins.horizontalStartMargin ?? 0) +
      Number(siteMargins.horizontalEndMargin ?? 0)
    );
  }, [
    horizontalAxes,
    siteMargins.horizontalStartMargin,
    siteMargins.horizontalEndMargin,
  ]);

  const drawableWidth = Math.max(width - PADDING * 2, 1);
  const drawableHeight = Math.max(height - PADDING * 2, 1);

  const scale = Math.min(
    drawableWidth / Math.max(siteWidth, 1),
    drawableHeight / Math.max(siteHeight, 1)
  );

  const gridWidth = siteWidth * scale;
  const gridHeight = siteHeight * scale;

  const originX = (width - gridWidth) / 2;
  const originY = (height - gridHeight) / 2;

  const verticalStartMargin = Number(siteMargins.verticalStartMargin ?? 0);
  const horizontalStartMargin = Number(siteMargins.horizontalStartMargin ?? 0);

  const getCanvasX = (position: number) => {
    return originX + (verticalStartMargin + position) * scale;
  };

  const getCanvasY = (position: number) => {
    return originY + (horizontalStartMargin + position) * scale;
  };

  const updateAxisPosition = (
    axisId: string,
    direction: AxisDirection,
    position: number
  ) => {
    const nextPosition = Math.max(0, roundToTwoDecimals(position));

    onChange(
      axes.map((axis) => {
        if (getAxisId(axis) !== axisId) return axis;

        return {
          ...axis,
          position: nextPosition,
          direction,
        } as Axis;
      })
    );
  };

  const deleteAxis = (axisId: string) => {
    onChange(axes.filter((axis) => getAxisId(axis) !== axisId));
    setSelectedAxisId(null);
  };

  const handleAxisDragMove = (
    event: KonvaEventObject<DragEvent>,
    axis: Axis
  ) => {
    const direction = getAxisDirection(axis);
    const axisId = getAxisId(axis);

    if (direction === 'vertical') {
      const x = event.target.x();
      const nextPosition = (x - originX) / scale - verticalStartMargin;
      updateAxisPosition(axisId, direction, nextPosition);
      return;
    }

    const y = event.target.y();
    const nextPosition = (y - originY) / scale - horizontalStartMargin;
    updateAxisPosition(axisId, direction, nextPosition);
  };

  const renderDimension = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    value: number,
    orientation: AxisDirection
  ) => {
    const label = roundToTwoDecimals(value).toFixed(2);

    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;

    if (orientation === 'vertical') {
      return (
        <Group key={`dim-v-${x1}-${x2}-${label}`}>
          <Line
            points={[x1, y1, x2, y2]}
            stroke="#64748b"
            strokeWidth={1}
            dash={[4, 4]}
          />
          <Line points={[x1, y1 - 5, x1, y1 + 5]} stroke="#64748b" />
          <Line points={[x2, y2 - 5, x2, y2 + 5]} stroke="#64748b" />
          <Text
            x={midX - 25}
            y={midY - 22}
            width={50}
            align="center"
            text={label}
            fontSize={DIMENSION_FONT_SIZE}
            fill="#334155"
          />
        </Group>
      );
    }

    return (
      <Group key={`dim-h-${y1}-${y2}-${label}`}>
        <Line
          points={[x1, y1, x2, y2]}
          stroke="#64748b"
          strokeWidth={1}
          dash={[4, 4]}
        />
        <Line points={[x1 - 5, y1, x1 + 5, y1]} stroke="#64748b" />
        <Line points={[x2 - 5, y2, x2 + 5, y2]} stroke="#64748b" />
        <Text
          x={midX + 8}
          y={midY - 8}
          width={60}
          align="left"
          text={label}
          fontSize={DIMENSION_FONT_SIZE}
          fill="#334155"
        />
      </Group>
    );
  };

  const renderDimensions = () => {
    const items = [];

    const leftX = originX;
    const rightX = originX + gridWidth;
    const topY = originY;
    const bottomY = originY + gridHeight;

    const verticalPositions = [
      {
        key: 'left-margin',
        labelValue: verticalStartMargin,
        canvasPosition: originX,
      },
      ...verticalAxes.map((axis) => ({
        key: getAxisId(axis),
        labelValue: getAxisPosition(axis),
        canvasPosition: getCanvasX(getAxisPosition(axis)),
      })),
      {
        key: 'right-margin',
        labelValue: Number(siteMargins.verticalEndMargin ?? 0),
        canvasPosition: rightX,
      },
    ];

    for (let index = 0; index < verticalPositions.length - 1; index += 1) {
      const current = verticalPositions[index];
      const next = verticalPositions[index + 1];
      const value =
        index === 0
          ? verticalStartMargin
          : index === verticalPositions.length - 2
            ? Number(siteMargins.verticalEndMargin ?? 0)
            : getAxisPosition(verticalAxes[index]) -
              getAxisPosition(verticalAxes[index - 1]);

      items.push(
        renderDimension(
          current.canvasPosition,
          bottomY + (isMobile ? 26 : 36),
          next.canvasPosition,
          bottomY + (isMobile ? 26 : 36),
          Math.max(0, value),
          'vertical'
        )
      );
    }

    const horizontalPositions = [
      {
        key: 'top-margin',
        labelValue: horizontalStartMargin,
        canvasPosition: originY,
      },
      ...horizontalAxes.map((axis) => ({
        key: getAxisId(axis),
        labelValue: getAxisPosition(axis),
        canvasPosition: getCanvasY(getAxisPosition(axis)),
      })),
      {
        key: 'bottom-margin',
        labelValue: Number(siteMargins.horizontalEndMargin ?? 0),
        canvasPosition: bottomY,
      },
    ];

    for (let index = 0; index < horizontalPositions.length - 1; index += 1) {
      const current = horizontalPositions[index];
      const next = horizontalPositions[index + 1];
      const value =
        index === 0
          ? horizontalStartMargin
          : index === horizontalPositions.length - 2
            ? Number(siteMargins.horizontalEndMargin ?? 0)
            : getAxisPosition(horizontalAxes[index]) -
              getAxisPosition(horizontalAxes[index - 1]);

      items.push(
        renderDimension(
          rightX + (isMobile ? 18 : 30),
          current.canvasPosition,
          rightX + (isMobile ? 18 : 30),
          next.canvasPosition,
          Math.max(0, value),
          'horizontal'
        )
      );
    }

    return items;
  };

  const renderAxes = () => {
    return axes.map((axis) => {
      const direction = getAxisDirection(axis);
      const axisId = getAxisId(axis);
      const isSelected = selectedAxisId === axisId;

      if (direction === 'vertical') {
        const x = getCanvasX(getAxisPosition(axis));

        return (
          <Group
            key={axisId}
            x={x}
            y={0}
            draggable
            dragBoundFunc={(pos) => ({
              x: Math.min(Math.max(pos.x, originX), originX + gridWidth),
              y: 0,
            })}
            onDragMove={(event) => handleAxisDragMove(event, axis)}
            onClick={() => setSelectedAxisId(axisId)}
            onTap={() => setSelectedAxisId(axisId)}
          >
            <Line
              points={[0, originY, 0, originY + gridHeight]}
              stroke={isSelected ? '#2563eb' : '#0f172a'}
              strokeWidth={isSelected ? SELECTED_STROKE_WIDTH : AXIS_STROKE_WIDTH}
            />
            <Line
              points={[0, originY, 0, originY + gridHeight]}
              stroke="transparent"
              strokeWidth={AXIS_HIT_WIDTH}
            />
            <Rect
              x={-BADGE_WIDTH / 2}
              y={originY - BADGE_HEIGHT - 8}
              width={BADGE_WIDTH}
              height={BADGE_HEIGHT}
              fill={isSelected ? '#2563eb' : '#e2e8f0'}
              cornerRadius={8}
            />
            <Text
              x={-BADGE_WIDTH / 2}
              y={originY - BADGE_HEIGHT - 2}
              width={BADGE_WIDTH}
              align="center"
              text={getAxisLabel(axis)}
              fontSize={LABEL_FONT_SIZE}
              fill={isSelected ? '#ffffff' : '#0f172a'}
              fontStyle="bold"
            />
            {isSelected && (
              <Group
                x={BADGE_WIDTH / 2 + 8}
                y={originY - BADGE_HEIGHT - 8}
                onClick={() => deleteAxis(axisId)}
                onTap={() => deleteAxis(axisId)}
              >
                <Circle radius={12} fill="#ef4444" x={12} y={12} />
                <Text
                  x={4}
                  y={2}
                  width={16}
                  align="center"
                  text="×"
                  fontSize={18}
                  fill="#ffffff"
                  fontStyle="bold"
                />
              </Group>
            )}
          </Group>
        );
      }

      const y = getCanvasY(getAxisPosition(axis));

      return (
        <Group
          key={axisId}
          x={0}
          y={y}
          draggable
          dragBoundFunc={(pos) => ({
            x: 0,
            y: Math.min(Math.max(pos.y, originY), originY + gridHeight),
          })}
          onDragMove={(event) => handleAxisDragMove(event, axis)}
          onClick={() => setSelectedAxisId(axisId)}
          onTap={() => setSelectedAxisId(axisId)}
        >
          <Line
            points={[originX, 0, originX + gridWidth, 0]}
            stroke={isSelected ? '#2563eb' : '#0f172a'}
            strokeWidth={isSelected ? SELECTED_STROKE_WIDTH : AXIS_STROKE_WIDTH}
          />
          <Line
            points={[originX, 0, originX + gridWidth, 0]}
            stroke="transparent"
            strokeWidth={AXIS_HIT_WIDTH}
          />
          <Rect
            x={originX - BADGE_WIDTH - 8}
            y={-BADGE_HEIGHT / 2}
            width={BADGE_WIDTH}
            height={BADGE_HEIGHT}
            fill={isSelected ? '#2563eb' : '#e2e8f0'}
            cornerRadius={8}
          />
          <Text
            x={originX - BADGE_WIDTH - 8}
            y={-BADGE_HEIGHT / 2 + 6}
            width={BADGE_WIDTH}
            align="center"
            text={getAxisLabel(axis)}
            fontSize={LABEL_FONT_SIZE}
            fill={isSelected ? '#ffffff' : '#0f172a'}
            fontStyle="bold"
          />
          {isSelected && (
            <Group
              x={originX - BADGE_WIDTH - 38}
              y={-12}
              onClick={() => deleteAxis(axisId)}
              onTap={() => deleteAxis(axisId)}
            >
              <Circle radius={12} fill="#ef4444" x={12} y={12} />
              <Text
                x={4}
                y={2}
                width={16}
                align="center"
                text="×"
                fontSize={18}
                fill="#ffffff"
                fontStyle="bold"
              />
            </Group>
          )}
        </Group>
      );
    });
  };

  return (
    <div style={{ width: '100%', touchAction: 'none' }}>
      <Stage width={width} height={height}>
        <Layer>
          <Rect
            x={originX}
            y={originY}
            width={gridWidth}
            height={gridHeight}
            fill="#f8fafc"
            stroke="#94a3b8"
            strokeWidth={1.5}
          />

          {verticalAxes.map((axis) => {
            const x = getCanvasX(getAxisPosition(axis));

            return (
              <Line
                key={`grid-v-${getAxisId(axis)}`}
                points={[x, originY, x, originY + gridHeight]}
                stroke="#cbd5e1"
                strokeWidth={1}
              />
            );
          })}

          {horizontalAxes.map((axis) => {
            const y = getCanvasY(getAxisPosition(axis));

            return (
              <Line
                key={`grid-h-${getAxisId(axis)}`}
                points={[originX, y, originX + gridWidth, y]}
                stroke="#cbd5e1"
                strokeWidth={1}
              />
            );
          })}

          {renderDimensions()}
          {renderAxes()}
        </Layer>
      </Stage>

      <div className="border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
        برای حذف محور، اول روی محور بزن؛ سپس دکمه قرمز × را انتخاب کن.
      </div>
    </div>
  );
}
