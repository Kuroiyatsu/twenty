// Temporary stub for @lingui/core/macro to avoid SWC plugin issues
// This replaces macros with simple identity functions for development

export interface MessageDescriptor {
  id: string;
  message?: string;
  comment?: string;
  context?: string;
}

export function msg(strings: TemplateStringsArray, ...values: any[]): MessageDescriptor {
  // Simple template literal processing
  let result = strings[0];
  for (let i = 0; i < values.length; i++) {
    result += values[i] + strings[i + 1];
  }
  return {
    id: result,
    message: result
  };
}

export function t(strings: TemplateStringsArray, ...values: any[]): string {
  // Simple template literal processing
  let result = strings[0];
  for (let i = 0; i < values.length; i++) {
    result += values[i] + strings[i + 1];
  }
  return result;
}
