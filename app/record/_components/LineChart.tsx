import { Colors, Spacing } from "@/constants/theme";
import { View } from "react-native";
import Svg, { Path, Circle as SvgCircle } from "react-native-svg";

interface LineChartProps {
  data: number[];
}

export default function LineChart({ data }: LineChartProps) {
  if (data.length < 2) return null;
  const W = 300,
    H = 80,
    PAD = 10;
  const min = Math.min(...data) - 1;
  const max = Math.max(...data) + 1;
  const range = max - min || 1;

  const points = data.map((v, i) => ({
    x: PAD + (i / (data.length - 1)) * (W - PAD * 2),
    y: PAD + (1 - (v - min) / range) * (H - PAD * 2),
  }));

  const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");

  return (
    <View style={{ alignItems: "center", marginTop: Spacing.sm }}>
      <Svg width={W} height={H}>
        <Path d={d} stroke={Colors.primary} strokeWidth={2.5} fill="none" />
        <SvgCircle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r={4} fill={Colors.primary} />
      </Svg>
    </View>
  );
}
