import { configureSuccessNotifier, toast, useToastStore } from "./toastStore";

/** Lets the notifier's promise settle. */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("toast.success", () => {
  beforeEach(() => {
    useToastStore.setState({ current: null });
  });

  it("sends a phone notification instead of a toast when one can be shown", async () => {
    const notifier = jest.fn().mockResolvedValue(true);
    configureSuccessNotifier(notifier);

    toast.success("Task created", "Created.");
    await flush();

    expect(notifier).toHaveBeenCalledWith("Task created", "Created.");
    expect(useToastStore.getState().current).toBeNull();
  });

  it("falls back to a toast when the notification can't be shown", async () => {
    configureSuccessNotifier(jest.fn().mockResolvedValue(false));

    toast.success("Profile updated");
    await flush();

    expect(useToastStore.getState().current).toMatchObject({ type: "success", title: "Profile updated" });
  });

  it("falls back to a toast when the notifier fails", async () => {
    configureSuccessNotifier(jest.fn().mockRejectedValue(new Error("native module missing")));

    toast.success("Room created");
    await flush();

    expect(useToastStore.getState().current).toMatchObject({ title: "Room created" });
  });

  it("keeps errors as in-app toasts", () => {
    const notifier = jest.fn().mockResolvedValue(true);
    configureSuccessNotifier(notifier);

    toast.error("Couldn't save");

    expect(notifier).not.toHaveBeenCalled();
    expect(useToastStore.getState().current).toMatchObject({ type: "error", title: "Couldn't save" });
  });
});
