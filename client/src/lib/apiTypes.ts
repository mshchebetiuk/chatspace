export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
export type TypeGuard<T> = (value: unknown) => value is T;

export interface ApiJsonResponseOptions<T> {
  responseType: "json";
  validateData: TypeGuard<T>;
}

export interface ApiVoidResponseOptions {
  responseType: "void";
}

export type ApiResponseOptions<T> =
  | ApiJsonResponseOptions<T>
  | ApiVoidResponseOptions;
