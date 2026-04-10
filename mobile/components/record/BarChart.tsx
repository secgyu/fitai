import { Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { Text, View } from "react-native";
import Svg, { Line, Rect } from "react-native-svg";

interface BarChartProps {
  data: { label: string; volume: number }[];
}

export default function BarChart({ data }: BarChartProps) {
  const W = 300,
    H = 120,
    PAD = 20;
  const maxVol = Math.max(...data.map((d) => d.volume)) || 1;
  const barW = Math.min(36, (W - PAD * 2) / data.length - 8);

  return (
    <View style={{ alignItems: "center", marginVertical: Spacing.sm }}>
      <Svg width={W} height={H + 20}>
        <Line x1={PAD} y1={H} x2={W - PAD} y2={H} stroke={Colors.border} strokeWidth={1} />
        {data.map((item, i) => {
          const barH = (item.volume / maxVol) * (H - PAD);
          const x = PAD + i * ((W - PAD * 2) / data.length) + ((W - PAD * 2) / data.length - barW) / 2;
          const y = H - barH;
          const isLast = i === data.length - 1;
          return (
            <View key={i}>
              <Rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={4}
                fill={isLast ? Colors.primary : `${Colors.primary}60`}
              />
            </View>
          );
        })}
      </Svg>
      <View style={{ flexDirection: "row", width: W, paddingHorizontal: PAD }}>
        {data.map((item, i) => (
          <Text
            key={i}
            style={{
              flex: 1,
              textAlign: "center",
              fontFamily: Fonts.body.medium,
              fontSize: FontSizes.xxs,
              color: Colors.textMuted,
            }}
          >
            {item.label}
          </Text>
        ))}
      </View>
    </View>
  );
}
