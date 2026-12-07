import { AxiosError, AxiosHeaders } from "axios";

import { getApiErrorMessage } from "./apiErrors";

function axiosError(options: { status?: number; message?: string; code?: string }): AxiosError {
  const config = { headers: new AxiosHeaders() };
  const response = options.status
    ? { status: options.status, statusText: "", headers: {}, config, data: { message: options.message } }
    : undefined;
  return new AxiosError("Request failed", options.code, config, undefined, response);
}

describe("getApiErrorMessage", () => {
  it("prefers the server's message", () => {
    expect(getApiErrorMessage(axiosError({ status: 400, message: "Title is required" }))).toBe("Title is required");
  });

  it("explains timeouts", () => {
    expect(getApiErrorMessage(axiosError({ code: "ECONNABORTED" }))).toMatch(/timed out/);
  });

  it("explains an unreachable server", () => {
    expect(getApiErrorMessage(axiosError({}))).toMatch(/Can't reach the server/);
  });

  it("uses the fallback for a server error without a message", () => {
    expect(getApiErrorMessage(axiosError({ status: 500 }), "Couldn't save")).toBe("Couldn't save");
  });

  it("passes through plain errors", () => {
    expect(getApiErrorMessage(new Error("Boom"))).toBe("Boom");
  });
});
