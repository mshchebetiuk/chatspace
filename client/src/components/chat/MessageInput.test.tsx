// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

describe("MessageInput", () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("should initialize jsdom environment", () => {
    expect(document.body).toBeInTheDocument();
    expect(localStorage.length).toBe(0);
    expect(typeof window).toBe("object");
  });

  it("should render message input with initial state", async () => {
    const importedModule = await import("./MessageInput");
    const MessageInput = importedModule.MessageInput;

    console.log("Module exports:", Object.keys(importedModule));
    console.log("MessageInput type:", typeof MessageInput);

    const onSendMessage = vi.fn();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });
    const counter = screen.getByText("0 / 500");

    expect(textarea).toBeInTheDocument();
    expect(textarea).toHaveAttribute("placeholder", "Type a message...");
    expect(textarea).toHaveValue("");
    expect(textarea).toBeEnabled();

    expect(sendButton).toBeInTheDocument();
    expect(sendButton).toBeDisabled();

    expect(counter).toBeInTheDocument();
    expect(onSendMessage).not.toHaveBeenCalled();
  });

  it("should update message input and character count when typing", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    await user.type(textarea, "Hello Alex!");
    const counter = screen.getByText("11 / 500");

    expect(textarea).toHaveValue("Hello Alex!");
    expect(counter).toBeInTheDocument();
    expect(sendButton).toBeEnabled();
    expect(onSendMessage).not.toHaveBeenCalled();
  });

  it("should prevent typing more than 500 characters", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup({ delay: null });

    const longMessage = "a".repeat(501);

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    await user.type(textarea, longMessage);
    const counter = screen.getByText("500 / 500");

    expect(textarea).toHaveAttribute("maxlength", "500");
    expect(textarea).toHaveValue(longMessage.slice(0, 500));
    expect(counter).toBeInTheDocument();
    expect(sendButton).toBeEnabled();
    expect(onSendMessage).not.toHaveBeenCalled();
  });

  it("should persist message draft to localStorage when typing", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });

    await user.type(textarea, "Hello Alex!");

    const rawDrafts = localStorage.getItem("chatspace:drafts:guest");
    const parsedDrafts = rawDrafts ? JSON.parse(rawDrafts) : null;

    expect(textarea).toHaveValue("Hello Alex!");
    expect(rawDrafts).not.toBeNull();

    expect(parsedDrafts).toEqual({ "1": "Hello Alex!" });
    expect(onSendMessage).not.toHaveBeenCalled();
  });

  it("should start with an empty draft in a new test", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });
    const counter = screen.getByText("0 / 500");

    const rawDrafts = localStorage.getItem("chatspace:drafts:guest");
    const parsedDrafts = rawDrafts ? JSON.parse(rawDrafts) : null;

    expect(textarea).toHaveValue("");
    expect(counter).toBeInTheDocument();
    expect(sendButton).toBeDisabled();
    expect(rawDrafts).toBeNull();
    expect(parsedDrafts).toBeNull();
    expect(onSendMessage).not.toHaveBeenCalled();
  });

  it("should call onSendMessage when clicking the send button", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    await user.type(textarea, "Hello Alex!");

    expect(textarea).toBeEnabled();
    expect(onSendMessage).not.toHaveBeenCalled();

    await user.click(sendButton);

    expect(onSendMessage).toHaveBeenCalledTimes(1);
    expect(onSendMessage).toHaveBeenCalledWith("Hello Alex!");
  });

  it("should clear message draft and reset UI after sending", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    await user.type(textarea, "Hello Alex!");

    expect(textarea).toHaveValue("Hello Alex!");
    expect(sendButton).toBeEnabled();

    await user.click(sendButton);

    const rawDrafts = localStorage.getItem("chatspace:drafts:guest");
    const parsedDrafts = rawDrafts ? JSON.parse(rawDrafts) : null;

    expect(textarea).toHaveValue("");
    expect(screen.getByText("0 / 500")).toBeInTheDocument();
    expect(sendButton).toBeDisabled();
    expect(textarea).toHaveFocus();
    expect(parsedDrafts).toEqual({ "1": "" });
    expect(onSendMessage).toHaveBeenCalledTimes(1);
  });

  it("should trim whitespace before sending a message", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();
    const message = "  Hello Alex!  ";

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    await user.type(textarea, message);

    expect(textarea).toHaveValue(message);
    expect(screen.getByText("15 / 500")).toBeInTheDocument();
    expect(sendButton).toBeEnabled();
    expect(onSendMessage).not.toHaveBeenCalled();

    await user.click(sendButton);

    expect(onSendMessage).toHaveBeenCalledWith("Hello Alex!");
    expect(onSendMessage).toHaveBeenCalledTimes(1);
    expect(textarea).toHaveValue("");
  });

  it("should send a message when pressing Enter", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    await user.type(textarea, "Hello Alex!");

    expect(textarea).toHaveValue("Hello Alex!");
    expect(textarea).toHaveFocus();
    expect(onSendMessage).not.toHaveBeenCalled();

    await user.keyboard("{Enter}");

    expect(onSendMessage).toHaveBeenCalledWith("Hello Alex!");
    expect(onSendMessage).toHaveBeenCalledTimes(1);
    expect(textarea).toHaveValue("");
    expect(screen.getByText("0 / 500")).toBeInTheDocument();
    expect(sendButton).toBeDisabled();
  });

  it("should insert a newline when pressing Shift and Enter", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });
    const expectedMessage = "Hello Alex!\nHow are you?";

    await user.type(textarea, "Hello Alex!");
    await user.keyboard("{Shift>}{Enter}{/Shift}");
    await user.type(textarea, "How are you?");

    const rawDrafts = localStorage.getItem("chatspace:drafts:guest");
    const parsedDrafts = rawDrafts ? JSON.parse(rawDrafts) : null;

    expect(textarea).toHaveValue(expectedMessage);
    expect(screen.getByText("24 / 500")).toBeInTheDocument();
    expect(sendButton).toBeEnabled();
    expect(textarea).toHaveFocus();
    expect(onSendMessage).not.toHaveBeenCalled();
    expect(parsedDrafts).toEqual({ "1": expectedMessage });
  });

  it("should not send a message when pressing Enter during IME composition", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    await user.type(textarea, "Hello Alex!");

    fireEvent.keyDown(textarea, {
      key: "Enter",
      code: "Enter",
      isComposing: true,
    });

    const rawDrafts = localStorage.getItem("chatspace:drafts:guest");
    const parsedDrafts = rawDrafts ? JSON.parse(rawDrafts) : null;

    expect(textarea).toHaveValue("Hello Alex!");
    expect(screen.getByText("11 / 500")).toBeInTheDocument();
    expect(sendButton).toBeEnabled();
    expect(textarea).toHaveFocus();
    expect(onSendMessage).not.toHaveBeenCalled();
    expect(parsedDrafts).toEqual({ "1": "Hello Alex!" });
  });

  it("should prevent user interaction when message input is disabled", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={true}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    await user.type(textarea, "Hello Alex!");
    await user.click(sendButton);

    expect(textarea).toBeDisabled();
    expect(sendButton).toBeDisabled();
    expect(textarea).toHaveValue("");
    expect(screen.getByText("0 / 500")).toBeInTheDocument();
    expect(onSendMessage).not.toHaveBeenCalled();
    expect(localStorage.getItem("chatspace:drafts:guest")).toBeNull();
  });

  it("should prevent sending a whitespace-only message", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();
    const message = " ".repeat(5);

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    await user.type(textarea, message);

    expect(textarea).toBeEnabled();
    expect(textarea).toHaveValue(message);
    expect(screen.getByText("5 / 500")).toBeInTheDocument();
    expect(sendButton).toBeDisabled();

    await user.click(sendButton);
    expect(onSendMessage).not.toHaveBeenCalled();

    await user.click(textarea);
    await user.keyboard("{Enter}");
    expect(onSendMessage).not.toHaveBeenCalled();

    const rawDrafts = localStorage.getItem("chatspace:drafts:guest");
    const parsedDrafts = rawDrafts ? JSON.parse(rawDrafts) : null;

    expect(textarea).toHaveValue(message);
    expect(parsedDrafts).toEqual({ "1": message });
  });

  it("should prevent sending an empty message", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    expect(textarea).toBeEnabled();
    expect(textarea).toHaveValue("");
    expect(screen.getByText("0 / 500")).toBeInTheDocument();
    expect(sendButton).toBeDisabled();

    await user.click(sendButton);
    expect(onSendMessage).not.toHaveBeenCalled();

    await user.click(textarea);
    await user.keyboard("{Enter}");

    expect(onSendMessage).not.toHaveBeenCalled();
    expect(textarea).toHaveValue("");
    expect(localStorage.getItem("chatspace:drafts:guest")).toBeNull();
  });

  it("should maintain separate drafts for different conversations", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    const { rerender } = render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });

    await user.type(textarea, "Hello Alex!");
    expect(textarea).toHaveValue("Hello Alex!");

    rerender(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="2"
      />,
    );

    expect(textarea).toHaveValue("");
    expect(screen.getByText("0 / 500")).toBeInTheDocument();

    await user.type(textarea, "Hello Maria!");

    const rawDrafts = localStorage.getItem("chatspace:drafts:guest");
    const parsedDrafts = rawDrafts ? JSON.parse(rawDrafts) : null;

    expect(textarea).toHaveValue("Hello Maria!");
    expect(screen.getByText("12 / 500")).toBeInTheDocument();
    expect(parsedDrafts).toEqual({
      "1": "Hello Alex!",
      "2": "Hello Maria!",
    });
    expect(onSendMessage).not.toHaveBeenCalled();
  });

  it("should restore drafts when switching between conversations", async () => {
    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    const { rerender } = render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    await user.type(textarea, "Hello Alex!");

    rerender(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="2"
      />,
    );

    await user.type(textarea, "Hello Maria!");

    rerender(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    expect(textarea).toHaveValue("Hello Alex!");
    expect(screen.getByText("11 / 500")).toBeInTheDocument();
    expect(sendButton).toBeEnabled();

    rerender(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="2"
      />,
    );

    expect(textarea).toHaveValue("Hello Maria!");
    expect(screen.getByText("12 / 500")).toBeInTheDocument();
    expect(sendButton).toBeEnabled();

    const rawDrafts = localStorage.getItem("chatspace:drafts:guest");
    const parsedDrafts = rawDrafts ? JSON.parse(rawDrafts) : null;

    expect(parsedDrafts).toEqual({
      "1": "Hello Alex!",
      "2": "Hello Maria!",
    });
    expect(onSendMessage).not.toHaveBeenCalled();
  });

  it("should load existing drafts from localStorage on initial render", async () => {
    const savedDrafts = {
      "1": "Hello Alex!",
      "2": "Hello Maria!",
    };

    localStorage.setItem("chatspace:drafts:guest", JSON.stringify(savedDrafts));

    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();

    const { rerender } = render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    expect(textarea).toHaveValue("Hello Alex!");
    expect(screen.getByText("11 / 500")).toBeInTheDocument();
    expect(sendButton).toBeEnabled();

    rerender(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="2"
      />,
    );

    expect(textarea).toHaveValue("Hello Maria!");
    expect(screen.getByText("12 / 500")).toBeInTheDocument();
    expect(sendButton).toBeEnabled();

    const rawDrafts = localStorage.getItem("chatspace:drafts:guest");
    const parsedDrafts = rawDrafts ? JSON.parse(rawDrafts) : null;

    expect(parsedDrafts).toEqual(savedDrafts);
    expect(onSendMessage).not.toHaveBeenCalled();
  });

  it("should clear only the active conversation draft after sending", async () => {
    const savedDrafts = {
      "1": "Hello Alex!",
      "2": "Hello Maria!",
    };

    localStorage.setItem("chatspace:drafts:guest", JSON.stringify(savedDrafts));

    const { MessageInput } = await import("./MessageInput");
    const onSendMessage = vi.fn();
    const user = userEvent.setup();

    const { rerender } = render(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: /message/i });
    const sendButton = screen.getByRole("button", { name: /send/i });

    expect(textarea).toHaveValue("Hello Alex!");
    expect(sendButton).toBeEnabled();

    await user.click(sendButton);

    expect(onSendMessage).toHaveBeenCalledWith("Hello Alex!");
    expect(onSendMessage).toHaveBeenCalledTimes(1);
    expect(textarea).toHaveValue("");
    expect(screen.getByText("0 / 500")).toBeInTheDocument();
    expect(sendButton).toBeDisabled();

    rerender(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="2"
      />,
    );

    expect(textarea).toHaveValue("Hello Maria!");
    expect(screen.getByText("12 / 500")).toBeInTheDocument();
    expect(sendButton).toBeEnabled();

    rerender(
      <MessageInput
        placeholder="Type a message..."
        onSendMessage={onSendMessage}
        disabled={false}
        conversationId="1"
      />,
    );

    const rawDrafts = localStorage.getItem("chatspace:drafts:guest");
    const parsedDrafts = rawDrafts ? JSON.parse(rawDrafts) : null;

    expect(textarea).toHaveValue("");
    expect(parsedDrafts).toEqual({
      "1": "",
      "2": "Hello Maria!",
    });

    expect(onSendMessage).toHaveBeenCalledTimes(1);
  });
});
