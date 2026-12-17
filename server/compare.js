// Keep input validation and response handling testable without network clients.
export function compareAnswers(documentAnswer, webAnswer, currentDocument) {
  return async (req, res) => {
    const input = req.query.question;
    if (typeof input !== "string" || !input.trim()) {
      return res.status(400).json({ error: "Provide one non-empty question." });
    }

    const question = input.trim();
    try {
      const document = await documentAnswer(currentDocument(), question);
      const web = await webAnswer(question);
      return res.json({ ragAnswer: document.text, mcpAnswer: web.text });
    } catch {
      return res.status(502).json({ error: "Could not retrieve answers." });
    }
  };
}
