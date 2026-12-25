import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileUpload } from "../../react/src/components/file-upload/file-upload";

function getFileInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector('input[type="file"]');
  if (!(input instanceof HTMLInputElement)) {
    throw new Error("File input not found");
  }
  return input;
}

function getDropzone(container: HTMLElement): HTMLElement {
  const dropzone = container.querySelector('[data-slot="file-upload-dropzone"]');
  if (!(dropzone instanceof HTMLElement)) {
    throw new Error("FileUpload dropzone not found");
  }
  return dropzone;
}

function makeFile(name = "report.txt", content = "hello") {
  return new File([content], name, { type: "text/plain" });
}

describe("FileUpload", () => {
  it("exposes a single accessible upload control", () => {
    render(<FileUpload />);

    const control = screen.getByRole("button", { name: "Choose file" });
    expect(control).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("uses the existing label props for its accessible name", () => {
    render(<FileUpload label="Drop receipt" buttonLabel="Upload receipt" />);

    expect(
      screen.getByRole("button", { name: "Upload receipt" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Drop receipt")).toBeInTheDocument();
  });

  it("is reachable by keyboard with the focus-visible ring convention", async () => {
    const user = userEvent.setup();

    render(<FileUpload />);
    const control = screen.getByRole("button", { name: "Choose file" });

    await user.tab();

    expect(control).toHaveFocus();
    expect(control).toHaveClass("focus-visible:ring-2");
    expect(control).toHaveClass("focus-visible:ring-accent-strong");
    expect(control).toHaveClass("focus-visible:ring-offset-2");
    expect(control).toHaveClass("focus-visible:ring-offset-surface");
  });

  it("activates the file input with Enter", async () => {
    const user = userEvent.setup();
    const { container } = render(<FileUpload />);
    const fileInput = getFileInput(container);
    const clickSpy = vi.spyOn(fileInput, "click").mockImplementation(() => {});

    await user.tab();
    await user.keyboard("{Enter}");

    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it("activates the file input with Space", async () => {
    const user = userEvent.setup();
    const { container } = render(<FileUpload />);
    const fileInput = getFileInput(container);
    const clickSpy = vi.spyOn(fileInput, "click").mockImplementation(() => {});

    await user.tab();
    await user.keyboard(" ");

    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it("activates the file input with a mouse click on the control", async () => {
    const user = userEvent.setup();
    const { container } = render(<FileUpload />);
    const fileInput = getFileInput(container);
    const clickSpy = vi.spyOn(fileInput, "click").mockImplementation(() => {});

    await user.click(screen.getByRole("button", { name: "Choose file" }));

    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it("activates the file input when clicking the dropzone", async () => {
    const user = userEvent.setup();
    const { container } = render(<FileUpload />);
    const fileInput = getFileInput(container);
    const clickSpy = vi.spyOn(fileInput, "click").mockImplementation(() => {});

    await user.click(screen.getByText("Drag & drop files here or"));

    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it("handles selected files through the existing API", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn<(files: File[]) => void>();
    const { container } = render(<FileUpload onChange={handleChange} />);
    const file = makeFile();

    await user.upload(getFileInput(container), file);

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange.mock.calls[0]?.[0]).toEqual([file]);
    expect(screen.getByText("report.txt")).toBeInTheDocument();
  });

  it("cannot be activated when disabled", async () => {
    const user = userEvent.setup();
    const { container } = render(<FileUpload disabled />);
    const control = screen.getByRole("button", { name: "Choose file" });
    const fileInput = getFileInput(container);
    const clickSpy = vi.spyOn(fileInput, "click").mockImplementation(() => {});

    expect(control).toBeDisabled();

    await user.tab();
    expect(control).not.toHaveFocus();

    await user.keyboard("{Enter}");
    await user.click(control);
    await user.click(screen.getByText("Drag & drop files here or"));

    expect(clickSpy).not.toHaveBeenCalled();
  });

  it("does not accept dropped files when disabled", () => {
    const handleChange = vi.fn();
    const { container } = render(
      <FileUpload disabled onChange={handleChange} />,
    );
    const file = makeFile();

    fireEvent.drop(getDropzone(container), {
      dataTransfer: { files: [file] },
    });

    expect(handleChange).not.toHaveBeenCalled();
    expect(screen.queryByText("report.txt")).not.toBeInTheDocument();
  });

  it("keeps drag-and-drop selection working", () => {
    const handleChange = vi.fn<(files: File[]) => void>();
    const { container } = render(<FileUpload onChange={handleChange} />);
    const dropzone = getDropzone(container);
    const file = makeFile();

    fireEvent.dragOver(dropzone, { dataTransfer: { files: [file] } });
    fireEvent.drop(dropzone, { dataTransfer: { files: [file] } });

    expect(handleChange).toHaveBeenCalledWith([file]);
    expect(screen.getByText("report.txt")).toBeInTheDocument();
  });
});
