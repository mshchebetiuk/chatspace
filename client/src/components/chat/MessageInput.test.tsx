// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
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
});
