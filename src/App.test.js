import { render, screen } from "@testing-library/react";
import RenderQA from "./components/RenderQA";

test("a question keeps its document and search answers distinct", () => {
  const answer = { ragAnswer: "PDF text", mcpAnswer: "Web text" };
  render(<RenderQA conversation={[{ question: "Which source?", answer }]} />);
  expect(screen.getByText("PDF text")).toBeInTheDocument();
  expect(screen.getByText("Web text")).toBeInTheDocument();
});

test("a failed request shows one error instead of empty answers", () => {
  const answer = { error: "Could not retrieve answers." };
  render(<RenderQA conversation={[{ question: "Retry?", answer }]} />);
  expect(screen.getByRole("alert")).toHaveTextContent(answer.error);
  expect(screen.queryByText(/RAG Answer/)).not.toBeInTheDocument();
});
