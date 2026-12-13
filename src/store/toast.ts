export type Toast = { id: number; message: string; tone: 'error' | 'success' };

let listener: ((toast: Toast) => void) | null = null;
let next = 0;

export const onToast = (handler: (toast: Toast) => void) => {
  listener = handler;
  return () => {
    listener = null;
  };
};

export const showToast = (message: string, tone: Toast['tone'] = 'error') => listener?.({ id: ++next, message, tone });
