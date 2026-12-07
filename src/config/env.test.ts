import { resolveLoopbackForDevice } from "./env";

// The address the device used to reach Metro; each test sets it.
jest.mock("expo-constants", () => ({ __esModule: true, default: { expoConfig: {} } }));

function setMetroHost(hostUri: string | undefined) {
  const constants = jest.requireMock<{ default: { expoConfig: { hostUri?: string } } }>("expo-constants").default;
  constants.expoConfig = { hostUri };
}

describe("resolveLoopbackForDevice", () => {
  it("points localhost at the computer when the phone reached Metro over the network", () => {
    setMetroHost("192.168.1.20:8081");
    expect(resolveLoopbackForDevice("http://localhost:8080/api/v1")).toBe("http://192.168.1.20:8080/api/v1");
    expect(resolveLoopbackForDevice("http://127.0.0.1:8080/api/v1")).toBe("http://192.168.1.20:8080/api/v1");
  });

  it("leaves localhost alone when Metro is reached through localhost (simulator, adb reverse)", () => {
    setMetroHost("localhost:8081");
    expect(resolveLoopbackForDevice("http://localhost:8080/api/v1")).toBe("http://localhost:8080/api/v1");
  });

  it("never touches a real server address", () => {
    setMetroHost("192.168.1.20:8081");
    expect(resolveLoopbackForDevice("https://api.example.com/api/v1")).toBe("https://api.example.com/api/v1");
    expect(resolveLoopbackForDevice("http://localhost.example.com/api")).toBe("http://localhost.example.com/api");
  });
});
