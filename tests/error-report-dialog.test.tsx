import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import messages from "@/lib/i18n/messages/es.json";
import { ApiError, postFeedback } from "@/lib/api";
import { ErrorReportDialog } from "@/components/translate/ErrorReportDialog";

// Mantiene la ApiError real y mockea solo la llamada de red.
vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  return { ...actual, postFeedback: vi.fn() };
});

const postFeedbackMock = vi.mocked(postFeedback);

function renderDialog(onOpenChange = vi.fn()) {
  render(
    <NextIntlClientProvider locale="es" messages={messages}>
      <ErrorReportDialog
        open
        onOpenChange={onOpenChange}
        sourceText="casa"
        translation="uta"
        onSubmitted={vi.fn()}
      />
    </NextIntlClientProvider>,
  );
  return { onOpenChange };
}

beforeEach(() => {
  postFeedbackMock.mockReset();
});

describe("ErrorReportDialog", () => {
  it("muestra los labels i18n en español", () => {
    renderDialog();
    expect(screen.getByText("Reportar error")).toBeInTheDocument();
    expect(screen.getByLabelText("Tipo de error")).toBeInTheDocument();
    expect(screen.getByLabelText("Traducción sugerida (opcional)")).toBeInTheDocument();
    expect(screen.getByLabelText("Notas (opcional)")).toBeInTheDocument();
  });

  it("selecciona el tipo de error y envía el payload correcto", async () => {
    const user = userEvent.setup();
    postFeedbackMock.mockResolvedValue({ feedback_id: "f1", stored: true });
    const { onOpenChange } = renderDialog();

    await user.selectOptions(screen.getByLabelText("Tipo de error"), "sentido");
    await user.type(screen.getByLabelText("Traducción sugerida (opcional)"), "wak'a");
    await user.type(screen.getByLabelText("Notas (opcional)"), "nota");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(postFeedbackMock).toHaveBeenCalledWith({
      endpoint: "translate",
      source_text: "casa",
      system_output: "uta",
      error_type: "sentido",
      suggested: "wak'a",
      notes: "nota",
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("en 429 muestra el mensaje de rate limit sin cerrar el diálogo", async () => {
    const user = userEvent.setup();
    postFeedbackMock.mockRejectedValue(new ApiError("RATE_LIMITED", "límite", 429));
    const { onOpenChange } = renderDialog();

    await user.type(screen.getByLabelText("Traducción sugerida (opcional)"), "wak'a");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Alcanzaste el límite de reportes (5 por minuto). Espera un momento.",
    );
    // Lo escrito sigue visible y el diálogo no se cerró.
    expect(screen.getByLabelText("Traducción sugerida (opcional)")).toHaveValue("wak'a");
    expect(screen.getByText("Reportar error")).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });
});
