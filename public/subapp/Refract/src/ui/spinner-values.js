import {
  getFieldStep,
  isAddField,
  isAgeField,
  isAxisField,
  isCylinderField,
  isSphereField,
} from "./field-metadata.js?v=20260310-14";
import {
  readSignedFieldValue,
  syncFieldSign,
  setStoredFieldSign,
  writeSignedFieldValue,
} from "./sign-fields.js?v=20260310-14";
import {
  MAX_AXIS,
  MAX_AGE,
  MIN_AGE,
} from "./spinner-constants.js?v=20260310-14";

export function getInputMeta(input) {
  return {
    step: getFieldStep(input),
    isAxis: isAxisField(input),
    isAge: isAgeField(input),
    isAdd: isAddField(input),
    isCylinder: isCylinderField(input),
    isSphere: isSphereField(input),
  };
}

export function getCurrentFieldValue(input, meta) {
  const numericValue = parseFloat(input.value) || 0;

  if (meta.isAxis || meta.isAge) {
    return numericValue;
  }

  const signedValue = readSignedFieldValue(input);
  return Number.isNaN(signedValue) ? numericValue : signedValue;
}

export function writeSignedValue(input, meta, value, options = {}) {
  if (document.activeElement === input && (meta.isSphere || meta.isCylinder)) {
    setStoredFieldSign(input, "");
    input.value = String(value);
    if (options.dispatch !== false) input.dispatchEvent(new Event("change"));
    return;
  }
  writeSignedFieldValue(input, value, {
    ...options,
    step: meta.step,
    unsigned: meta.isAxis || meta.isAge,
  });
}

export function syncSignedDisplay(input, meta, value) {
  syncFieldSign(input, value, { unsigned: meta.isAxis || meta.isAge });
}

export function cycleAxis(input, offset) {
  const currentValue = parseFloat(input.value) || 0;
  if (!currentValue) return offset < 0 ? MAX_AXIS : 1;
  return ((currentValue - 1 + offset + MAX_AXIS) % MAX_AXIS) + 1;
}

export function adjustAge(input, offset) {
  const currentValue = parseFloat(input.value) || 0;
  return Math.max(MIN_AGE, Math.min(MAX_AGE, currentValue + offset));
}
