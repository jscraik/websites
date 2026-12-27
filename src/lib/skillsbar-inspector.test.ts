import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it("binds native controls without duplicating the shared copy and radio handlers", async () => {
  const native = { dataset: { scenario: "security" }, setAttribute: vi.fn(), addEventListener: vi.fn() };
  const radio = { ...native, setAttribute: vi.fn(), addEventListener: vi.fn() };
  const copy = { addEventListener: vi.fn() };
  const wrapper = { addEventListener: vi.fn() };
  vi.stubGlobal("document", {
    querySelectorAll(selector: string) {
      if (selector === ".scenario") return [native, radio];
      if (selector === ".scenario[aria-pressed]") return [native];
      return [];
    },
    querySelector: (selector: string) => selector === "button#copy-command" ? copy : null,
    getElementById: (id: string) => id === "copy-command" ? wrapper : null,
  });
  await import("./skillsbar-inspector");
  expect(native.setAttribute).toHaveBeenCalledWith("aria-pressed", "true");
  expect(radio.setAttribute).not.toHaveBeenCalled();
  expect(radio.addEventListener).toHaveBeenCalledWith("click", expect.any(Function));
  expect(copy.addEventListener).toHaveBeenCalledOnce();
  expect(wrapper.addEventListener).not.toHaveBeenCalled();
});
