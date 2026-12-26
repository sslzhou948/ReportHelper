const DRAWING = {
  width: 186,
  height: 44,
  top: 7,
  bottom: 7
};

const COLORS = {
  ok: '#2E7D5B',
  high: '#DC2626',
  positive: '#DC2626',
  abnormal: '#DC2626',
  low: '#2563EB'
};

const AREA_STARTS = {
  ok: 'rgba(46, 125, 91, 0.20)',
  high: 'rgba(220, 38, 38, 0.18)',
  positive: 'rgba(220, 38, 38, 0.18)',
  abnormal: 'rgba(220, 38, 38, 0.18)',
  low: 'rgba(37, 99, 235, 0.20)'
};

const HALOS = {
  ok: 'rgba(46, 125, 91, 0.20)',
  high: 'rgba(220, 38, 38, 0.20)',
  positive: 'rgba(220, 38, 38, 0.20)',
  abnormal: 'rgba(220, 38, 38, 0.20)',
  low: 'rgba(37, 99, 235, 0.20)'
};

function numericPoint(point) {
  const x = Number(point && point.x);
  const y = Number(point && point.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x, y, tone: point.tone || 'ok' };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round1(value) {
  return Number(value.toFixed(1));
}

function sampleCubicBezier(p1, cp1, cp2, p2, steps) {
  const out = [];
  for (let s = 1; s <= steps; s += 1) {
    const t = s / steps;
    const mt = 1 - t;
    const x = mt * mt * mt * p1.x
      + 3 * mt * mt * t * cp1.x
      + 3 * mt * t * t * cp2.x
      + t * t * t * p2.x;
    const y = mt * mt * mt * p1.y
      + 3 * mt * mt * t * cp1.y
      + 3 * mt * t * t * cp2.y
      + t * t * t * p2.y;
    out.push({
      x: round1(x),
      y: round1(clamp(y, DRAWING.top, DRAWING.height - DRAWING.bottom))
    });
  }
  return out;
}

function sampleSpline(points, neutralCurve) {
  if (points.length < 2) return [];
  const sampled = [{ x: round1(points[0].x), y: round1(clamp(points[0].y, DRAWING.top, DRAWING.height - DRAWING.bottom)) }];

  if (neutralCurve) {
    const start = points[0];
    const end = points[points.length - 1];
    const midY = clamp(start.y - 4, DRAWING.top, DRAWING.height - DRAWING.bottom);
    const cp1 = { x: start.x + (end.x - start.x) * 0.35, y: midY };
    const cp2 = { x: start.x + (end.x - start.x) * 0.65, y: midY };
    return sampled.concat(sampleCubicBezier(start, cp1, cp2, end, 10));
  }

  if (points.length === 2) {
    const start = points[0];
    const end = points[1];
    const dx = end.x - start.x;
    const cp1 = { x: start.x + dx * 0.42, y: start.y };
    const cp2 = { x: end.x - dx * 0.42, y: end.y };
    return sampled.concat(sampleCubicBezier(start, cp1, cp2, end, 10));
  }

  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[index - 1] || points[index];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[index + 2] || p2;
    const cp1 = {
      x: p1.x + (p2.x - p0.x) / 6,
      y: p1.y + (p2.y - p0.y) / 6
    };
    const cp2 = {
      x: p2.x - (p3.x - p1.x) / 6,
      y: p2.y - (p3.y - p1.y) / 6
    };
    sampled.push(...sampleCubicBezier(p1, cp1, cp2, p2, 6));
  }
  return sampled;
}

Component({
  properties: {
    sparkline: {
      type: Object,
      value: null,
      observer() {
        this.prepare();
      }
    }
  },

  data: {
    color: COLORS.ok,
    areaStart: AREA_STARTS.ok,
    halo: HALOS.ok,
    areaSlices: [],
    segments: [],
    endPoint: null
  },

  lifetimes: {
    attached() {
      this.prepare();
    }
  },

  methods: {
    prepare() {
      const sparkline = this.data.sparkline || {};
      const points = (sparkline.curvePoints || []).map(numericPoint).filter(Boolean);
      if (points.length < 2) {
        this.setData({ areaSlices: [], segments: [], endPoint: null });
        return;
      }

      const tone = sparkline.tone || points[points.length - 1].tone || 'ok';
      const color = COLORS[tone] || COLORS.ok;
      const areaStart = AREA_STARTS[tone] || AREA_STARTS.ok;
      const halo = HALOS[tone] || HALOS.ok;
      const sampled = sampleSpline(points, !!sparkline.neutralCurve);

      const areaSlices = [];
      const segments = [];
      for (let i = 1; i < sampled.length; i += 1) {
        const a = sampled[i - 1];
        const b = sampled[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len < 0.2) continue;

        const sliceTop = round1((a.y + b.y) / 2);
        const sliceHeight = round1(Math.max(2, DRAWING.height - sliceTop));
        areaSlices.push({
          id: `a${i}`,
          left: a.x,
          top: sliceTop,
          width: round1(Math.max(1.2, Math.abs(dx) + 1.2)),
          height: sliceHeight
        });

        segments.push({
          id: `${i}`,
          left: a.x,
          top: a.y,
          width: round1(len + 1.4),
          angle: round1(Math.atan2(dy, dx) * 180 / Math.PI)
        });
      }

      const latest = sampled[sampled.length - 1];
      this.setData({
        color,
        areaStart,
        halo,
        areaSlices,
        segments,
        endPoint: latest ? { left: latest.x, top: latest.y } : null
      });
    }
  }
});
