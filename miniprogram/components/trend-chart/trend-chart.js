const CHART = {
  width: 626,
  height: 356,
  left: 72,
  right: 24,
  top: 44,
  bottom: 72,
  pointGap: 104
};

const TONE_COLORS = {
  ok: '#2E7D5B',
  high: '#DC2626',
  positive: '#DC2626',
  abnormal: '#DC2626',
  low: '#2563EB'
};

const AREA_COLORS = {
  ok: 'rgba(46, 125, 91, 0.16)',
  high: 'rgba(220, 38, 38, 0.15)',
  positive: 'rgba(220, 38, 38, 0.15)',
  abnormal: 'rgba(220, 38, 38, 0.15)',
  low: 'rgba(37, 99, 235, 0.16)'
};

function toNumberOrNull(value) {
  if (value === '' || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function roundTick(value) {
  if (value >= 100) return Math.round(value / 10) * 10;
  if (value >= 10) return Math.round(value);
  return Math.round(value * 10) / 10;
}

function round1(value) {
  return Number(value.toFixed(1));
}

function formatTick(value) {
  const rounded = roundTick(value);
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

function formatDateLabel(date) {
  const [, month, day] = `${date}`.split('-');
  if (!month || !day) return `${date}`;
  return `${Number(month)}/${Number(day)}`;
}

function toneStatusLabel(tone) {
  if (tone === 'low') return '↓ 偏低';
  if (tone === 'high' || tone === 'positive') return '↑ 偏高';
  return '正常';
}

function sampleSpline(points, minY, maxY) {
  if (points.length < 2) return points;
  const sampled = [{ x: round1(points[0].x), y: round1(points[0].y) }];
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[index - 1] || points[index];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[index + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    const steps = 6;
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const mt = 1 - t;
      const x = mt * mt * mt * p1.x
        + 3 * mt * mt * t * cp1x
        + 3 * mt * t * t * cp2x
        + t * t * t * p2.x;
      const y = mt * mt * mt * p1.y
        + 3 * mt * mt * t * cp1y
        + 3 * mt * t * t * cp2y
        + t * t * t * p2.y;
      sampled.push({
        x: round1(x),
        y: round1(Math.min(maxY, Math.max(minY, y)))
      });
    }
  }
  return sampled;
}

Component({
  properties: {
    history: {
      type: Array,
      value: []
    }
  },
  data: {
    points: [],
    segments: [],
    areaSlices: [],
    xLabels: [],
    yTicks: [],
    refLines: [],
    refBand: null,
    chartWidth: CHART.width,
    lineColor: TONE_COLORS.ok,
    areaStart: AREA_COLORS.ok,
    selectedIndex: -1,
    selectedPoint: null
  },
  observers: {
    history() {
      this.prepare();
    }
  },
  lifetimes: {
    attached() {
      this.prepare();
    }
  },
  methods: {
    onPointTap(event) {
      const index = Number(event.currentTarget.dataset.index);
      const points = this.data.points || [];
      if (!Number.isFinite(index) || !points[index]) return;
      const selectedPoint = points[index];
      this.setData({
        selectedIndex: index,
        selectedPoint
      });
      this.triggerEvent('selectpoint', { index, point: selectedPoint });
    },

    prepare() {
      const rows = (this.data.history || [])
        .filter((row) => row.valueType !== 'qualitative')
        .filter((row) => toNumberOrNull(row.valueNumeric) !== null)
        .slice()
        .reverse();

      if (!rows.length) {
        this.setData({
          points: [],
          segments: [],
          areaSlices: [],
          xLabels: [],
          yTicks: [],
          refLines: [],
          refBand: null,
          chartWidth: CHART.width,
          selectedIndex: -1,
          selectedPoint: null
        });
        return;
      }

      const values = rows.map((row) => toNumberOrNull(row.valueNumeric));
      const latest = rows[rows.length - 1];
      const latestTone = latest.tone || 'ok';
      const lineColor = TONE_COLORS[latestTone] || TONE_COLORS.ok;
      const areaStart = AREA_COLORS[latestTone] || AREA_COLORS.ok;
      const latestRefLow = toNumberOrNull(latest.refRangeLow);
      const latestRefHigh = toNumberOrNull(latest.refRangeHigh);
      const scaleValues = values.slice();
      if (latestRefLow !== null) scaleValues.push(latestRefLow);
      if (latestRefHigh !== null) scaleValues.push(latestRefHigh);

      let min = Math.min(...scaleValues);
      let max = Math.max(...scaleValues);
      const padding = Math.max((max - min) * 0.18, max === min ? Math.max(Math.abs(max) * 0.12, 1) : 0.4);
      min -= padding;
      max += padding;
      const span = max - min || 1;
      const plotHeight = CHART.height - CHART.top - CHART.bottom;
      const plotBottom = CHART.height - CHART.bottom;
      const chartWidth = Math.max(CHART.width, CHART.left + CHART.right + (rows.length - 1) * CHART.pointGap + 124);

      const yToPx = (value) => CHART.top + (max - value) / span * plotHeight;
      const tickValues = [max, min + span * 0.66, min + span * 0.33, min];
      const yTicks = tickValues.map((value) => ({
        value: formatTick(value),
        y: yToPx(value)
      }));

      const refLines = [];
      if (latestRefLow !== null) {
        refLines.push({
          id: 'low',
          y: yToPx(latestRefLow),
          label: latestRefHigh !== null ? `下限 ${formatTick(latestRefLow)}` : `参考下限 ${formatTick(latestRefLow)}`
        });
      }
      if (latestRefHigh !== null) {
        refLines.push({
          id: 'high',
          y: yToPx(latestRefHigh),
          label: latestRefLow !== null ? `上限 ${formatTick(latestRefHigh)}` : `参考上限 ${formatTick(latestRefHigh)}`
        });
      }
      const refBand = latestRefLow !== null && latestRefHigh !== null
        ? {
          top: Math.min(yToPx(latestRefLow), yToPx(latestRefHigh)),
          height: Math.abs(yToPx(latestRefLow) - yToPx(latestRefHigh))
        }
        : null;

      const points = rows.map((row, index) => {
        const value = toNumberOrNull(row.valueNumeric);
        const x = CHART.left + index * CHART.pointGap;
        const y = yToPx(value);
        const tone = row.tone || 'ok';
        return {
          index,
          x: round1(x),
          y: round1(y),
          tone,
          statusLabel: toneStatusLabel(tone),
          date: row.reportDate,
          hospital: row.hospital || '',
          unit: row.unit || '',
          valueText: formatTick(value),
          isLatest: index === rows.length - 1
        };
      });

      const sampled = sampleSpline(points, CHART.top, plotBottom);
      const areaSlices = [];
      const segments = [];
      for (let i = 1; i < sampled.length; i += 1) {
        const a = sampled[i - 1];
        const b = sampled[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const sliceTop = round1((a.y + b.y) / 2);
        areaSlices.push({
          id: `a${i}`,
          left: a.x,
          top: sliceTop,
          width: round1(Math.max(1.4, Math.abs(dx) + 1.2)),
          height: round1(Math.max(2, plotBottom - sliceTop))
        });
        segments.push({
          id: `${i}`,
          left: a.x,
          top: a.y,
          width: round1(Math.sqrt(dx * dx + dy * dy) + 1.2),
          angle: round1(Math.atan2(dy, dx) * 180 / Math.PI)
        });
      }

      const xLabels = points.map((point, index) => ({
        index,
        x: point.x,
        text: formatDateLabel(point.date)
      }));

      const selectedIndex = points.length - 1;
      const selectedPoint = points[selectedIndex];

      this.setData({
        points,
        segments,
        areaSlices,
        xLabels,
        yTicks,
        refLines,
        refBand,
        chartWidth,
        lineColor,
        areaStart,
        selectedIndex,
        selectedPoint
      });
    }
  }
});
