export type AxisDirection = 'horizontal' | 'vertical';

export type Axis = {
  id: string;
  name: string;
  position: number; // بر حسب متر
  direction: AxisDirection;
};
