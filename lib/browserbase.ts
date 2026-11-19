import Browserbase from "@browserbasehq/sdk";

let _bbClient: Browserbase | null = null;

export function getBrowserbaseClient(): Browserbase {
  if (!_bbClient) {
    const apiKey = process.env.BROWSERBASE_API_KEY;
    if (!apiKey) {
      throw new Error("BROWSERBASE_API_KEY is not set in environment.");
    }
    _bbClient = new Browserbase({ apiKey });
  }
  return _bbClient;
}

export async function createBrowserbaseSession() {
  const bb = getBrowserbaseClient();
  const projectId = process.env.BROWSERBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error("BROWSERBASE_PROJECT_ID is not set in environment.");
  }

  const session = await bb.sessions.create({
    projectId,
  });

  return session;
}
