import { AxiosError, AxiosResponse } from "axios";

/** An API error as axios throws it: `status` with an optional body ({ message, code, quota }). */
export const axiosError = (status: number, data?: unknown) =>
    new AxiosError("Request failed", undefined, undefined, undefined, { status, data } as AxiosResponse);

/** A request that never got a response (offline, DNS, CORS). */
export const networkError = () => new AxiosError("Network Error", AxiosError.ERR_NETWORK);
