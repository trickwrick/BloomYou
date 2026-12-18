export interface ContactInquiry {
  name?: string;
  email: string;
  message?: string;
  type: 'newsletter' | 'contact';
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}
