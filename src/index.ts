export type DeviceInfoInput = {
  userAgent?: string | null | undefined
  platform?: string | null | undefined
  appVersion?: string | null | undefined
}

export type PushSubscriptionKeys = {
  p256dh: string
  auth: string
}

export type PushSubscriptionInput = {
  endpoint: string
  keys: PushSubscriptionKeys
  expirationTime?: number | null | undefined
}

export type AgentScheduleDay =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday"

export type AgentScheduleTimeRange = {
  start: string
  end: string
}

export type AgentScheduleWeekly = Record<AgentScheduleDay, AgentScheduleTimeRange[]>

export type AgentScheduleException = {
  date: string
  closed: boolean
  hours?: AgentScheduleTimeRange[] | undefined
}

export type AgentScheduleInput = {
  timezone: string
  weekly: AgentScheduleWeekly
  exceptions?: AgentScheduleException[] | undefined
}

export type AssessmentItem = {
  key: string
  met: boolean
  rationale: string
}

export type AssessmentObservation = {
  key: string
  rationale: string
}

export type AssessmentDetails = {
  qualifiers?: AssessmentItem[]
  disqualifiers?: AssessmentItem[]
  intentSignals?: AssessmentItem[]
  observations?: AssessmentObservation[]
}

export type TypeDescriptor =
  | "bool"
  | "number"
  | "string"
  | {
      kind: string
      digits?: number | undefined
      minWords?: number | undefined
      values?: Array<string | number> | undefined
    }

export type CapturedFieldValue = string | number | boolean

export type FailValue =
  | CapturedFieldValue
  | {
      outside?: [number, number] | number[] | undefined
      in?: Array<string | number> | undefined
      not_in?: Array<string | number> | undefined
      lt?: number | undefined
      gt?: number | undefined
    }

export type CapturedField = {
  key: string
  description?: string | undefined
  type?: TypeDescriptor | undefined
  value: CapturedFieldValue
  fail_value?: FailValue | undefined
  award_for?: CapturedFieldValue | undefined
}

export type CapturedFieldStatus = "pass" | "fail" | "neutral" | "plain"

export type EnrichedLeadAddress = {
  streetLine1: string | null
  city: string | null
  stateCode: string | null
  postalCode: string | null
}

export type EnrichedLeadData = {
  basis: "identity" | "household"
  name: string
  ageRange: string | null
  gender: string | null
  addresses: EnrichedLeadAddress[]
  lineType: string | null
  carrier: string | null
  isPrepaid: boolean | null
  isCommercial: boolean | null
}

function evaluateCapturedFieldFailValue(
  failValue: FailValue | undefined,
  captured: CapturedFieldValue
): boolean {
  if (failValue === undefined) return false
  if (failValue === null || typeof failValue !== "object") return captured === failValue

  if (Array.isArray(failValue.in)) {
    return failValue.in.some((value) => value === captured)
  }
  if (Array.isArray(failValue.not_in)) {
    return !failValue.not_in.some((value) => value === captured)
  }
  if (Array.isArray(failValue.outside)) {
    const [lo, hi] = failValue.outside
    const numericCaptured = Number(captured)
    return numericCaptured < lo || numericCaptured > hi
  }
  if (typeof failValue.lt === "number") return Number(captured) < failValue.lt
  if (typeof failValue.gt === "number") return Number(captured) > failValue.gt

  throw new Error(`Invalid fail_value shape: ${JSON.stringify(failValue)}`)
}

export function deriveCapturedFieldStatus(field: CapturedField): CapturedFieldStatus {
  if (typeof field.value !== "boolean") {
    return "plain"
  }

  if (field.fail_value !== undefined) {
    return evaluateCapturedFieldFailValue(field.fail_value, field.value)
      ? "fail"
      : "pass"
  }

  if (field.award_for !== undefined) {
    return field.value === field.award_for ? "pass" : "neutral"
  }

  return "neutral"
}

export type TransferredLead = {
  callId: string
  leadId: string
  verifierVariant: "ai" | "blind"
  signalWireCustomerCallId: string | null
  sold: boolean | null
  refundState: "kept" | "limbo" | "refund_requested"
  isLimbo: boolean
  transferBridgedAt: number
  phoneNumber: string | null
  customerFullName?: string | null | undefined
  customerAddress?: string | null | undefined
  customerCity?: string | null | undefined
  customerState?: string | null | undefined
  customerZip?: string | null | undefined
  customerEmail?: string | null | undefined
  comments?: string | null | undefined
  assessmentDetails?: AssessmentDetails | null | undefined
  capturedFields?: CapturedField[] | null | undefined
  originalRecordingCallId?: string | null | undefined
  transferRecordingCallId?: string | null | undefined
  isTurboAnswered?: boolean | null | undefined
}

export type TransferredLeadRecording = {
  callId: string
  label: "Pre-Transfer Recording" | "Verifier Recording" | "Sales Call Recording"
  recordingType: "original" | "verifier" | "transfer"
  storageId: string
}
