const EXPRESSIONS = {
  normal: { eyeScaleY: 1.0, browOffsetY: 0, browTiltL: 0, browTiltR: 0, mouthScaleX: 1.0, mouthScaleY: 1.0, mouthOffsetY: 0 },
  focused: { eyeScaleY: 0.92, browOffsetY: -0.025, browTiltL: -0.10, browTiltR: 0.10, mouthScaleX: 0.92, mouthScaleY: 0.95, mouthOffsetY: 0 },
  happy: { eyeScaleY: 0.88, browOffsetY: 0.03, browTiltL: 0.06, browTiltR: -0.06, mouthScaleX: 1.45, mouthScaleY: 1.9, mouthOffsetY: 0.01 },
  shock: { eyeScaleY: 1.18, browOffsetY: 0.065, browTiltL: 0.08, browTiltR: -0.08, mouthScaleX: 0.65, mouthScaleY: 3.1, mouthOffsetY: -0.02 },
  blink: { eyeScaleY: 0.12, browOffsetY: -0.01, browTiltL: 0, browTiltR: 0, mouthScaleX: 1.0, mouthScaleY: 1.0, mouthOffsetY: 0 },
};

export function createExpressionController(initialId = 'normal') {
  let targetId = EXPRESSIONS[initialId] ? initialId : 'normal';
  let blinkTimer = 2.6;
  let blinkHold = 0;

  return {
    setExpression(id) {
      targetId = EXPRESSIONS[id] ? id : 'normal';
    },
    getExpressionId: () => targetId,
    update(dt) {
      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        blinkHold = 0.12;
        blinkTimer = 3.2 + (Math.sin(performance.now() * 0.0017) + 1) * 1.1;
      }
      if (blinkHold > 0) {
        blinkHold -= dt;
        const base = EXPRESSIONS[targetId];
        return { ...base, eyeScaleY: 0.12 };
      }
      return EXPRESSIONS[targetId];
    },
  };
}
