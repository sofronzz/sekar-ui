import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileUpload } from "../../react/src/components/file-upload/file-upload";

describe("FileUpload P1 fixes", () => {
  it("announces validation errors and calls onValidationError", async () => {
    const user = userEvent.setup();
    const onValidationError = vi.fn<(errors: string[]) => void>();
    const { container } = render(
      <FileUpload maxSizeMb={0} onValidationError={onValidationError} />,
    );

    const input = container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) throw new Error("file input missing");
    const file = new File(["hello"], "report.txt", { type: "text/plain" });

    await user.upload(input, file);

    expect(onValidationError).toHaveBeenCalledWith([
      expect.stringContaining("report.txt"),
    ]);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("report.txt");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", alert.id);
  });

  it("associates the dropzone label with the file input", () => {
    const { container } = render(<FileUpload label="Receipts" />);
    const input = container.querySelector('input[type="file"]');
    const dropzone = container.querySelector('[data-slot="file-upload-dropzone"]');
    expect(dropzone?.tagName).toBe("LABEL");
    expect(dropzone).toHaveAttribute("for", input?.id);
  });
});
