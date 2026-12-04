import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import messages from "@/lib/i18n/messages/es.json";
import { ApiError, postDictionary, postTranslate } from "@/lib/api";
import { TranslatorPanel } from "@/components/translate/TranslatorPanel";

// El panel usa useSearchParams de next/navigation: sin App Router, lo mockeamos.
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

// Mantiene la ApiError real y mockea las llamadas de red.
vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  return { ...actual, postTranslate: vi.fn(), postDictionary: vi.fn() };
});

const postTranslateMock = vi.mocked(postTranslate);
const postDictionaryMock = vi.mocked(postDictionary);

function renderPanel() {
  render(
    <NextIntlClientProvider locale="es" messages={messages}>
      <TranslatorPanel />
    </NextIntlClientProvider>,
  );
}

beforeEach(() => {
  postTranslateMock.mockReset();
  postDictionaryMock.mockReset();
  postDictionaryMock.mockResolvedValue({ results: [], total: 0 });
});

describe("TranslatorPanel INPUT_TOO_LONG", () => {
  it("muestra el mensaje i18n y no rompe la UI", async () => {
    const user = userEvent.setup();
    postTranslateMock.mockRejectedValue(
      new ApiError("INPUT_TOO_LONG", "La entrada excede el límite permitido", 422),
    );
    renderPanel();

    await user.type(screen.getByPlaceholderText("Escribe el texto a traducir…"), "hola");
    await user.click(screen.getByRole("button", { name: "Traducir" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "El texto supera los 512 caracteres.",
    );
    // El banner y el formulario siguen presentes: la vista no se rompió.
    expect(screen.getByText("Resultado experimental")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Traducir" })).toBeInTheDocument();
  });
});
