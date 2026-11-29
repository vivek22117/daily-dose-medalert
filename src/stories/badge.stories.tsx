// [build] library: 'shadcn'
import type { ComponentProps } from "react";
import { Badge } from "../components/ui/badge";

const meta = {
  title: "ui/Badge",
  component: Badge,
  tags: ["autodocs"],
  argTypes: {},
};
export default meta;

export const Base = {
  render: (args: ComponentProps<typeof Badge>) => (
    <Badge {...args}>Badge</Badge>
  ),
  args: {},
};
export const Secondary = {
  render: (args: ComponentProps<typeof Badge>) => (
    <Badge {...args}>Secondary</Badge>
  ),
  args: {
    variant: "secondary",
  },
};
export const Outline = {
  render: (args: ComponentProps<typeof Badge>) => (
    <Badge {...args}>Outline</Badge>
  ),
  args: {
    variant: "outline",
  },
};
export const Destructive = {
  render: (args: ComponentProps<typeof Badge>) => (
    <Badge {...args}>Destructive</Badge>
  ),
  args: {
    variant: "destructive",
  },
};
